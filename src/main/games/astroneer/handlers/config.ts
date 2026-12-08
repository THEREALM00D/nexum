import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import type {
  AstroneerLaunchConfig,
  AstroneerSettings,
  LaunchArguments,
} from "../../../../shared/types";
import { launchArgumentsToJson } from "../../../../shared/launchArgumentsConvert";
import { launchArgumentsField } from "../../launchArgumentsField";

const LAUNCH_ARGUMENTS_KEY = "launchArguments";

export function registerAstroneerHandlers(ctx: IpcContext): void {
  // Config de lancement (arguments), stockée dans ServerConfig comme les autres jeux.
  ipcMain.handle("astroneer:getConfig", (_, serverId?: string) =>
    ctx.getAstroneerConfig(serverId),
  );
  ipcMain.handle(
    "astroneer:setConfig",
    (_, cfg: Partial<AstroneerLaunchConfig>, serverId?: string) => {
      ctx.updateAstroneerConfig(serverId, cfg);
    },
  );

  // Config .ini (Engine.ini + AstroServerSettings.ini fusionnés) + arguments
  // de lancement de Nexum, un seul champ JSON de la page (ConfigPage).
  ipcMain.handle(
    "astroconfig:read",
    async (_, serverId?: string): Promise<AstroneerSettings> => ({
      ...ctx.astroConfigParser.read(ctx.getServerPath(serverId)),
      [LAUNCH_ARGUMENTS_KEY]: launchArgumentsToJson(
        ctx.getAstroneerConfig(serverId).launchArguments,
      ),
    }),
  );
  ipcMain.handle(
    "astroconfig:write",
    async (_, settings: AstroneerSettings, serverId?: string) => {
      const { [LAUNCH_ARGUMENTS_KEY]: field, ...ini } = settings;
      // Lu avant d'écrire les INI : un JSON illisible n'écrit rien.
      let launchArguments: LaunchArguments | undefined;
      try {
        launchArguments = launchArgumentsField("astroneer", field);
      } catch (error) {
        return { success: false, error: String((error as Error).message) };
      }
      const result = ctx.astroConfigParser.write(
        ctx.getServerPath(serverId),
        ini,
      );
      if (result.success && launchArguments)
        ctx.updateAstroneerConfig(serverId, { launchArguments });
      return result;
    },
  );
}
