import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import type { ArmaReforgerModsCleanup } from "../../../../shared/types";
import { AppError, appError } from "../../../utils/appError";
import { lt, managerLine } from "../../../i18n/logStrings";
import { folderInUse } from "../../../servers/sharedFolder";
import { usedModIds } from "../mods/modsState";
import {
  readDownloadedMods,
  removeModFolders,
  withSizes,
} from "../mods/addonsFolder";

type Result = { success: boolean; freed?: number; error?: string };

/**
 * Dossiers supprimables : mods téléchargés qu'aucun serveur du même dossier
 * n'utilise (actifs, désactivés) et qui ne sont la dépendance d'aucun
 * d'eux. Dépendances d'un mod utilisé illisibles : refus (`unreadable`).
 */
async function cleanupTargets(ctx: IpcContext, serverId: string) {
  const serverPath = ctx.getServerPath(serverId);
  const downloaded = await readDownloadedMods(serverPath);
  const { used, unreadable } = usedModIds(ctx, serverId, downloaded);
  const unused = [...downloaded].filter(([id]) => !used.has(id));
  const mods = await withSizes(serverPath, unused);
  const preview: ArmaReforgerModsCleanup = {
    mods,
    total: mods.reduce((sum, mod) => sum + mod.size, 0),
  };
  const folders = unused.map(([, folder]) => folder.folder);
  return { preview, folders, unreadable, serverPath };
}

/** Erreur du disque (fichier ouvert, droits) → code traduit. */
function cleanFailed(error: unknown): string {
  const fsError = error as NodeJS.ErrnoException;
  return appError("ARMA_REFORGER_MODS_CLEAN_FAILED", {
    path: fsError?.path ?? "",
    detail: fsError?.code ?? String(error),
  });
}

const dependenciesUnknown = (unreadable: string[]) =>
  new AppError("ARMA_REFORGER_MODS_DEPENDENCIES_UNKNOWN", {
    names: unreadable.join(", "),
  });

const failure = (
  code: "NO_SERVER_PATH" | "ARMA_REFORGER_MODS_SERVER_RUNNING",
): Result => ({ success: false, error: appError(code) });

// « Nettoyer le dossier des mods » : un mod retiré de la liste reste sur le
// disque (vérifié). Le serveur retélécharge au démarrage un mod de la liste
// dont le dossier manque.
export function registerArmaReforgerModsCleanupHandlers(ctx: IpcContext): void {
  ipcMain.handle(
    "armareforgermods:cleanupPreview",
    async (_, serverId: string): Promise<ArmaReforgerModsCleanup> => {
      if (!ctx.getServerPath(serverId)) return { mods: [], total: 0 };
      const { preview, unreadable } = await cleanupTargets(ctx, serverId);
      if (unreadable.length > 0) throw dependenciesUnknown(unreadable);
      return preview;
    },
  );

  ipcMain.handle(
    "armareforgermods:cleanup",
    async (_, serverId: string): Promise<Result> => {
      if (!ctx.getServerPath(serverId)) return failure("NO_SERVER_PATH");
      if (folderInUse(ctx, serverId)) {
        return failure("ARMA_REFORGER_MODS_SERVER_RUNNING");
      }
      const { preview, folders, unreadable, serverPath } = await cleanupTargets(
        ctx,
        serverId,
      );
      if (unreadable.length > 0) {
        return {
          success: false,
          error: dependenciesUnknown(unreadable).message,
        };
      }
      // Revérifié : le calcul des tailles prend du temps, et un serveur
      // planté est relancé 10 s après.
      if (folderInUse(ctx, serverId)) {
        return failure("ARMA_REFORGER_MODS_SERVER_RUNNING");
      }
      try {
        await removeModFolders(serverPath, folders);
      } catch (error) {
        return { success: false, error: cleanFailed(error) };
      }
      ctx.serverManagers
        .getOrCreate(serverId)
        .logOutsideSession(
          [
            managerLine(
              lt().modsCleaned(
                preview.mods.length,
                preview.total / 1024 / 1024,
              ),
            ),
          ],
          (line) => ctx.broadcastLog(serverId, line),
        );
      return { success: true, freed: preview.total };
    },
  );
}
