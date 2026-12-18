import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import { readServerPorts } from "../../../server/startServer";
import { folderInUse } from "../../../servers/sharedFolder";
import { appError } from "../../../utils/appError";
import { enableRcon, isRconEnabled } from "../rcon";

type Result = { success: boolean; error?: string };

/** Ports UDP de tous les serveurs de Nexum, lancés ou non. */
function usedUdpPorts(ctx: IpcContext): Set<number> {
  const ports = ctx.servers
    .list()
    .flatMap((server) => readServerPorts(ctx, server) ?? []);
  return new Set(
    ports.filter(({ protocol }) => protocol === "UDP").map(({ port }) => port),
  );
}

// RCON d'un serveur Arma Reforger (liste des joueurs), pour un `serverId`
// explicite.
export function registerArmaReforgerRconHandlers(ctx: IpcContext): void {
  ipcMain.handle("armareforgerrcon:isEnabled", (_, serverId: string): boolean =>
    isRconEnabled(ctx.getServerPath(serverId)),
  );

  // Refusé tant qu'un serveur de ce dossier (même config.json) tourne : il ne
  // lit le bloc qu'au démarrage, et Nexum afficherait « 0 joueur » d'ici là.
  ipcMain.handle("armareforgerrcon:enable", (_, serverId: string): Result => {
    const serverPath = ctx.getServerPath(serverId);
    if (!serverPath)
      return { success: false, error: appError("NO_SERVER_PATH") };
    if (folderInUse(ctx, serverId)) {
      return {
        success: false,
        error: appError("ARMA_REFORGER_RCON_SERVER_RUNNING"),
      };
    }
    try {
      enableRcon(serverPath, usedUdpPorts(ctx));
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });
}
