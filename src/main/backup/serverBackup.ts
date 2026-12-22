import { existsSync } from "fs";
import type { IpcContext } from "../ipc/context";
import type { BackupEntry } from "../../shared/types";
import { getGameBackupFilter } from "../games/registry";
import { getGameExtraSaveFolders, getGameSavePath } from "../games/saveData";
import { hasExpectedExe } from "../servers/detectGameType";
import { AppError, appErrorLogText } from "../utils/appError";
import { lt, managerLine } from "../i18n/logStrings";
import { hasSaveFiles } from "./saveFiles";
import { backupRunningServer } from "./runningBackup";

interface BackupOptions {
  /** Sauvegarde d'avant mise à jour (suffixe, rotation à part). */
  beforeUpdate?: boolean;
  /** Où écrire les lignes `[Manager]` (défaut : session du serveur). */
  log?: (line: string) => void;
}

/**
 * Sauvegarde le monde d'un serveur dans son dossier de sauvegarde, puis
 * applique la rotation. Point d'entrée unique : bouton « Créer une
 * sauvegarde », sauvegarde automatique et sauvegarde d'avant mise à jour.
 * Serveur lancé : voir `backupRunningServer`.
 */
export async function backupServer(
  ctx: IpcContext,
  serverId: string,
  { beforeUpdate = false, log }: BackupOptions = {},
): Promise<BackupEntry> {
  const server = ctx.servers.list().find((item) => item.id === serverId);
  const serverPath = ctx.getServerPath(serverId);
  if (!server || !serverPath) throw new AppError("NO_SERVER_PATH");
  const config = ctx.getServerConfig(serverId);
  const backupDir = ctx.getBackupDir(serverId);
  const savePath = getGameSavePath(server.gameType, serverPath, config);
  const extraFolders = getGameExtraSaveFolders(
    server.gameType,
    serverPath,
    config,
  );
  const manager = ctx.serverManagers.getOrCreate(serverId);
  const write = log ?? ((line: string) => manager.log(line));
  const sources = {
    world: savePath,
    // ARK : sans ses propres copies de retour arrière (dossier ~6× plus gros).
    keep: getGameBackupFilter(server.gameType),
    extraFolders,
  };
  const zip = () => ctx.backup.create(sources, backupDir, beforeUpdate);
  const watched = [
    savePath,
    ...extraFolders
      .filter((folder) => folder.savedWithWorld)
      .map((folder) => folder.path),
  ];

  const { entry, notes } =
    manager.getStatus() === "running" && existsSync(savePath)
      ? await backupRunningServer(ctx, server, watched, zip, write)
      : { entry: await zip(), notes: [] };
  write(managerLine(lt().backupCreated(entry.name)));
  rotateBackups(ctx, backupDir, config.backup.backupKeep, write);
  notes.forEach(write);
  return entry;
}

/**
 * Rotation après une sauvegarde. Un échec (verrous illisibles) ne supprime
 * rien et ne fait pas échouer la sauvegarde déjà créée : ligne de log.
 */
export function rotateBackups(
  ctx: IpcContext,
  dir: string,
  keep: number,
  write: (line: string) => void,
): void {
  try {
    ctx.backup.rotate(dir, keep);
  } catch (error) {
    write(
      managerLine(
        lt().backupRotationSkipped(appErrorLogText((error as Error).message)),
      ),
    );
  }
}

/**
 * Sauvegarde le monde avant une mise à jour du jeu (SteamCMD) ou des mods :
 * un patch qui casse la sauvegarde ne fait plus perdre de progression.
 *
 * Renvoie null quand il n'y a rien à faire : option désactivée, première
 * installation (pas d'exécutable, donc pas encore de monde ; pour Valheim, le
 * dossier des mondes serait celui du jeu solo) ou aucun monde sur le disque.
 * Lève `BACKUP_BEFORE_UPDATE_FAILED` si la sauvegarde échoue : l'appelant
 * annule alors la mise à jour.
 */
export async function backupBeforeUpdate(
  ctx: IpcContext,
  serverId: string,
  log: (line: string) => void,
): Promise<BackupEntry | null> {
  const server = ctx.servers.list().find((s) => s.id === serverId);
  if (!server?.path) return null;
  const cfg = ctx.getServerConfig(serverId);
  if (!cfg.backup.backupBeforeUpdate) return null;
  if (!hasExpectedExe(server.path, server.gameType)) return null;
  if (!hasSaveFiles(getGameSavePath(server.gameType, server.path, cfg))) {
    log(managerLine(lt().backupNoWorld));
    return null;
  }

  log(managerLine(lt().backupBeforeUpdate));
  try {
    return await backupServer(ctx, serverId, { beforeUpdate: true, log });
  } catch (e) {
    throw new AppError("BACKUP_BEFORE_UPDATE_FAILED", {
      msg: (e as Error).message,
    });
  }
}
