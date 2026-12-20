import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import type { ArmaReforgerModFiles } from "../../../../shared/types";
import { AppError, appError } from "../../../utils/appError";
import { folderInUse } from "../../../servers/sharedFolder";
import {
  listModFiles,
  modFilesDir,
  readModFile,
  writeModFile,
} from "../mods/modFiles";

type Result = { success: boolean; error?: string };

const failed = (error: string): Result => ({ success: false, error });

// Fichiers de réglages que les mods créent dans le profil du serveur. Lecture
// à tout moment, écriture serveur arrêté : chaque mod décide s'il réécrit le
// sien. serverId toujours explicite.
export function registerArmaReforgerModFilesHandlers(ctx: IpcContext): void {
  ipcMain.handle(
    "armareforgermods:listFiles",
    (_, serverId: string): ArmaReforgerModFiles => {
      const serverPath = ctx.getServerPath(serverId);
      return serverPath
        ? { folder: modFilesDir(serverPath), files: listModFiles(serverPath) }
        : { folder: "", files: [] };
    },
  );

  ipcMain.handle(
    "armareforgermods:readFile",
    (_, serverId: string, path: unknown): string => {
      const serverPath = ctx.getServerPath(serverId);
      if (!serverPath) throw new AppError("NO_SERVER_PATH");
      return readModFile(serverPath, path);
    },
  );

  ipcMain.handle(
    "armareforgermods:writeFile",
    (
      _,
      serverId: string,
      path: unknown,
      text: string,
      openedText: string,
    ): Result => {
      const serverPath = ctx.getServerPath(serverId);
      if (!serverPath) return failed(appError("NO_SERVER_PATH"));
      if (folderInUse(ctx, serverId))
        return failed(appError("ARMA_REFORGER_MOD_FILE_LOCKED"));
      try {
        writeModFile(serverPath, path, text, openedText);
        return { success: true };
      } catch (error) {
        return failed((error as Error).message);
      }
    },
  );
}
