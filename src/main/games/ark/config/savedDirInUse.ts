import type { IpcContext } from "../../../ipc/context";
import { appError } from "../../../utils/appError";
import { serversSharingFolder } from "../mods/usedMods";

/**
 * Erreur codée si un autre serveur ARK de la même installation utilise déjà
 * ce dossier de données (`Saved_<nom>`) : ils écriraient la même config et
 * le même monde. Deux serveurs sans dossier de données restent permis
 * (`Saved`, comme avant l'option).
 */
export function savedDirInUseError(
  ctx: IpcContext,
  serverId: string,
  suffix: string,
): string | null {
  if (!suffix) return null;
  const wanted = suffix.toLowerCase();
  const other = serversSharingFolder(ctx, serverId).find(
    (id) =>
      id !== serverId &&
      ctx.getArkConfig(id).savedDirSuffix.toLowerCase() === wanted,
  );
  if (!other) return null;
  const name = ctx.servers.list().find((server) => server.id === other)?.name;
  return appError("ARK_SAVED_DIR_IN_USE", {
    name: suffix,
    server: name ?? other,
  });
}
