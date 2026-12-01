import type { IpcContext } from "../../ipc/context";
import { ArkRconClient } from "./ArkRconClient";
import { readRconSettings } from "./gameUserSettingsIni";
import { arkConfigDir } from "./savedDir";

/** Client RCON d'un serveur ARK, null si RCON est désactivé dans l'INI. */
export function arkRconClient(
  ctx: IpcContext,
  serverId: string,
): ArkRconClient | null {
  const launch = ctx.getServerConfig(serverId).arkConfig;
  const rcon = readRconSettings(
    arkConfigDir(ctx.getServerPath(serverId), launch.savedDirSuffix),
    launch.rconPort,
  );
  return rcon.enabled ? new ArkRconClient(rcon.port, rcon.password) : null;
}
