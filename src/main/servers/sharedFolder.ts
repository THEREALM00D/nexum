import { resolve } from "path";
import type { IpcContext } from "../ipc/context";

const samePath = (first: string, second: string) =>
  resolve(first).toLowerCase() === resolve(second).toLowerCase();

/**
 * Serveurs Nexum du même jeu installés dans le même dossier que celui-ci
 * (lui compris) : ils partagent les mods téléchargés (ARK : deux mondes
 * séparés par `AltSaveDirectoryName`, par exemple).
 */
export function serversSharingFolder(
  ctx: IpcContext,
  serverId: string,
): string[] {
  const serverPath = ctx.getServerPath(serverId);
  const servers = ctx.servers.list();
  const gameType = servers.find((server) => server.id === serverId)?.gameType;
  if (!serverPath || !gameType) return [];
  return servers
    .filter(
      (server) =>
        server.gameType === gameType &&
        (server.id === serverId ||
          samePath(ctx.getServerPath(server.id), serverPath)),
    )
    .map((server) => server.id);
}

/** Vrai si un serveur du même dossier tourne (fichiers de mods ouverts). */
export function folderInUse(ctx: IpcContext, serverId: string): boolean {
  return serversSharingFolder(ctx, serverId).some((id) => {
    const status = ctx.serverManagers.getOrCreate(id).getStatus();
    return status !== "stopped" && status !== "crashed";
  });
}
