import type { IpcContext } from "../ipc/context";
import type { BackupEntry, Server } from "../../shared/types";
import { getGameSaveRequest } from "../games/saveRequests";
import { appErrorLogText } from "../utils/appError";
import { lt, managerLine } from "../i18n/logStrings";
import { newestMtime, waitForStableSave } from "./saveFiles";

const pad = (value: number) => String(value).padStart(2, "0");

/** Heure d'une écriture du jeu, date comprise si ce n'est pas aujourd'hui. */
function saveTime(ms: number): string {
  const date = new Date(ms);
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  if (date.toDateString() === new Date().toDateString()) return time;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${time}`;
}

/**
 * Serveur lancé : demande au jeu de sauvegarder s'il sait le faire (API REST
 * Palworld), attend que les fichiers ne bougent plus, puis zippe. Si le jeu
 * a écrit pendant le ZIP, le ZIP est refait une fois. Sinon, la sauvegarde
 * contient la dernière autosauvegarde du jeu : on l'écrit avec son heure.
 * `notes` : lignes à écrire après « Sauvegarde créée » (ce qu'elle contient).
 */
export async function backupRunningServer(
  ctx: IpcContext,
  server: Server,
  /** Monde et dossiers écrits avec lui (`savedWithWorld`). */
  watched: string[],
  zip: () => Promise<BackupEntry>,
  log: (line: string) => void,
): Promise<{ entry: BackupEntry; notes: string[] }> {
  const request = getGameSaveRequest(
    server.gameType,
    server.path,
    ctx.configParser,
    ctx.getServerConfig(server.id),
  );
  let requestedAt: number | undefined;
  if ("run" in request) {
    log(managerLine(lt().saveRequested));
    const at = Date.now();
    try {
      await request.run();
      requestedAt = at;
    } catch (error) {
      log(
        managerLine(
          lt().saveRequestFailed(appErrorLogText((error as Error).message)),
        ),
      );
    }
  }

  for (let attempt = 1; ; attempt++) {
    const wait = await waitForStableSave(watched, {
      changedAfter: requestedAt,
    });
    if (requestedAt !== undefined && (wait.newest ?? 0) < requestedAt) {
      log(managerLine(lt().saveNotWritten));
      requestedAt = undefined;
    } else if (!wait.stable) {
      log(managerLine(lt().saveStillWriting));
    }

    const entry = await zip();
    const changed = newestMtime(watched) !== wait.newest;
    if (changed && attempt === 1) {
      log(managerLine(lt().backupRetryChanged));
      ctx.backup.delete(entry.path);
      continue;
    }
    const notes: string[] = [];
    if (changed) notes.push(managerLine(lt().backupChangedDuringZip));
    if (requestedAt === undefined && wait.newest !== null) {
      notes.push(managerLine(lt().backupFromAutosave(saveTime(wait.newest))));
      if ("unavailable" in request) {
        if (request.unavailable === "restApiDisabled") {
          notes.push(managerLine(lt().backupRestApiHint));
        } else if (request.unavailable === "rconDisabled") {
          notes.push(managerLine(lt().backupRconHint));
        }
      }
    }
    return { entry, notes };
  }
}
