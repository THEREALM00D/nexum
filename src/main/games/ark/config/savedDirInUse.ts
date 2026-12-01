import type { IpcContext } from "../../../ipc/context";
import { appError } from "../../../utils/appError";
import { serversInFolder } from "../../../servers/sharedInstall";

/**
 * Nom de l'autre serveur ARK de l'installation `serverPath` qui utilise déjà
 * ce dossier de données (`Saved_<nom>`), ou null. `exceptId` : le serveur
 * concerné (null pendant l'ajout, il n'existe pas encore). Deux serveurs sans
 * dossier de données restent permis (`Saved`, comme avant l'option).
 */
export function savedDirOwner(
  ctx: IpcContext,
  serverPath: string,
  suffix: string,
  exceptId: string | null,
): string | null {
  if (!suffix) return null;
  const wanted = suffix.toLowerCase();
  const servers = ctx.servers.list();
  const owner = serversInFolder(ctx, serverPath).find(
    (id) =>
      id !== exceptId &&
      servers.find((server) => server.id === id)?.gameType === "ark" &&
      ctx.getArkConfig(id).savedDirSuffix.toLowerCase() === wanted,
  );
  if (!owner) return null;
  return servers.find((server) => server.id === owner)?.name ?? owner;
}

/**
 * Erreur codée si un autre serveur ARK de la même installation utilise déjà
 * ce dossier de données : ils écriraient la même config et le même monde.
 */
export function savedDirInUseError(
  ctx: IpcContext,
  serverId: string,
  suffix: string,
): string | null {
  const server = savedDirOwner(
    ctx,
    ctx.getServerPath(serverId),
    suffix,
    serverId,
  );
  return server
    ? appError("ARK_SAVED_DIR_IN_USE", { name: suffix, server })
    : null;
}
