import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import type {
  ArmaReforgerModSettings,
  ArmaReforgerModSettingsFile,
} from "../../../../shared/types";
import { appError } from "../../../utils/appError";
import { readMissionHeader, writeMissionHeader } from "../missionHeader";

type Result = { success: boolean; error?: string };

const failed = (error: string): Result => ({ success: false, error });

// Réglages des mods (missionHeader de config.json). Lus par le serveur au
// démarrage, jamais réécrits par lui : pas de verrou serveur lancé.
// serverId toujours explicite.
export function registerArmaReforgerModSettingsHandlers(ctx: IpcContext): void {
  ipcMain.handle(
    "armareforgermods:readSettings",
    (_, serverId: string): ArmaReforgerModSettingsFile => {
      const serverPath = ctx.getServerPath(serverId);
      return serverPath
        ? readMissionHeader(serverPath)
        : { settings: {}, fileText: "" };
    },
  );

  ipcMain.handle(
    "armareforgermods:writeSettings",
    (_, serverId: string, settings: ArmaReforgerModSettings): Result => {
      const serverPath = ctx.getServerPath(serverId);
      if (!serverPath) return failed(appError("NO_SERVER_PATH"));
      if (
        !settings ||
        typeof settings !== "object" ||
        Array.isArray(settings)
      ) {
        return failed(appError("ARMA_REFORGER_MOD_SETTINGS_INVALID"));
      }
      try {
        writeMissionHeader(serverPath, settings);
        return { success: true };
      } catch (error) {
        return failed((error as Error).message);
      }
    },
  );
}
