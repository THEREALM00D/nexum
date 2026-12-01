import { resolve } from "path";
import type { IpcContext } from "../ipc/context";
import { appError } from "../utils/appError";

/** Même dossier (séparateurs, `\` final et casse ignorés). */
export const samePath = (first: string, second: string): boolean =>
  !!first &&
  !!second &&
  resolve(first).toLowerCase() === resolve(second).toLowerCase();

/** Serveurs de Nexum installés dans ce dossier (ARK : un `Saved_<nom>` chacun). */
export function serversInFolder(ctx: IpcContext, serverPath: string): string[] {
  if (!serverPath) return [];
  return ctx.servers
    .list()
    .filter((server) => samePath(ctx.getServerPath(server.id), serverPath))
    .map((server) => server.id);
}

/**
 * Nom d'un AUTRE serveur lancé depuis ce dossier, ou null. Mettre à jour ou
 * vérifier les fichiers pendant qu'il tourne ferait écrire SteamCMD sur un
 * exe et des `.pak` ouverts.
 */
export function runningServerInFolder(
  ctx: IpcContext,
  serverPath: string,
  exceptId: string | null | undefined,
): string | null {
  const runningId = serversInFolder(ctx, serverPath).find((id) => {
    if (id === exceptId) return false;
    const status = ctx.serverManagers.getOrCreate(id).getStatus();
    return status !== "stopped" && status !== "crashed";
  });
  if (!runningId) return null;
  return (
    ctx.servers.list().find((server) => server.id === runningId)?.name ??
    runningId
  );
}

/** Erreur codée `INSTALL_FOLDER_IN_USE` si un autre serveur du dossier tourne. */
export function installInUseError(
  ctx: IpcContext,
  serverPath: string,
  exceptId: string | null | undefined,
): string | null {
  const server = runningServerInFolder(ctx, serverPath, exceptId);
  return server ? appError("INSTALL_FOLDER_IN_USE", { server }) : null;
}
