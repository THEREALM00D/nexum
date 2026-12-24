import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import { AppError, appError } from "../../../utils/appError";
import { readRawConfig, writeRawConfig } from "../rawConfig";

type Result = { success: boolean; error?: string };

/**
 * Onglet « Fichier brut » : config.json en texte. Écriture permise serveur
 * lancé, comme le formulaire (il ne réécrit pas ce fichier). serverId
 * toujours explicite.
 */
export function registerArmaReforgerRawConfigHandlers(ctx: IpcContext): void {
  ipcMain.handle(
    "armareforgerconfig:readRaw",
    (_, serverId: string): string => {
      const serverPath = ctx.getServerPath(serverId);
      if (!serverPath) throw new AppError("NO_SERVER_PATH");
      return readRawConfig(serverPath);
    },
  );

  ipcMain.handle(
    "armareforgerconfig:writeRaw",
    (_, serverId: string, text: string, openedText: string): Result => {
      const serverPath = ctx.getServerPath(serverId);
      if (!serverPath)
        return { success: false, error: appError("NO_SERVER_PATH") };
      try {
        writeRawConfig(serverPath, text, openedText);
        return { success: true };
      } catch (error) {
        return { success: false, error: (error as Error).message };
      }
    },
  );
}
