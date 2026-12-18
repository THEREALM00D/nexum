import type {
  ArmaReforgerListedMod,
  ArmaReforgerModEntry,
} from "../../../../shared/types";
import type { IpcContext } from "../../../ipc/context";
import { serversSharingFolder } from "../../../servers/sharedFolder";
import { cachedWorkshopMod } from "./workshopPage";
import { fetchWorkshopMods, type WorkshopMods } from "./workshopMods";
import { disabledEntries, readModEntries } from "./modEntries";
import { readDownloadedMods, type DownloadedFolder } from "./addonsFolder";

/**
 * Mods actifs (config.json) et désactivés (de chaque serveur du dossier) avec
 * leurs dépendances, de proche en proche : ce qu'aucun nettoyage ne touche.
 * Dépendances lues dans les mods téléchargés (donc pour la version présente,
 * même épinglée ou retirée du Workshop), plus celles des fiches déjà lues :
 * aucun appel réseau. `unreadable` : mods utilisés dont les dépendances sont
 * illisibles (téléchargement interrompu).
 */
export function usedModIds(
  ctx: IpcContext,
  serverId: string,
  downloaded: Map<string, DownloadedFolder>,
) {
  const queue = readModEntries(ctx.getServerPath(serverId)).mods.map(
    (mod) => mod.entry.modId,
  );
  for (const id of serversSharingFolder(ctx, serverId)) {
    const { disabledMods } = ctx.getArmaReforgerConfig(id);
    queue.push(...disabledEntries(disabledMods).map((mod) => mod.entry.modId));
  }
  const used = new Set<string>();
  const unreadable: string[] = [];
  for (let id = queue.pop(); id; id = queue.pop()) {
    if (used.has(id)) continue;
    used.add(id);
    const folder = downloaded.get(id);
    if (folder?.dependencies === null) unreadable.push(folder.name || id);
    queue.push(...(folder?.dependencies ?? []));
    for (const dependency of cachedWorkshopMod(id)?.dependencies ?? [])
      queue.push(dependency.id);
  }
  return { used, unreadable };
}

const listedMod = (
  entry: ArmaReforgerModEntry,
  enabled: boolean,
  workshop: WorkshopMods,
  downloaded: Map<string, DownloadedFolder>,
): ArmaReforgerListedMod => ({
  modId: entry.modId,
  name: entry.name,
  version: entry.version ?? null,
  enabled,
  workshop: workshop.found.get(entry.modId) ?? null,
  notOnWorkshop: workshop.missing.has(entry.modId),
  downloadedVersion: downloaded.get(entry.modId)?.version || null,
});

/**
 * Liste de la page Mods : actifs dans l'ordre du fichier, puis désactivés.
 * Un mod n'y est qu'une fois : écrit deux fois dans le fichier, ou désactivé
 * ici et rajouté par un autre serveur du dossier, l'entrée active l'emporte.
 */
export async function listMods(
  ctx: IpcContext,
  serverId: string,
  retryWorkshop: boolean,
) {
  const serverPath = ctx.getServerPath(serverId);
  const readEntries = () => {
    const entries = new Map<
      string,
      { entry: ArmaReforgerModEntry; enabled: boolean }
    >();
    const { disabledMods } = ctx.getArmaReforgerConfig(serverId);
    for (const [mods, enabled] of [
      [readModEntries(serverPath).mods, true],
      [disabledEntries(disabledMods), false],
    ] as const) {
      for (const { entry } of mods)
        if (!entries.has(entry.modId))
          entries.set(entry.modId, { entry, enabled });
    }
    return entries;
  };
  const workshop = await fetchWorkshopMods(
    [...readEntries().keys()],
    retryWorkshop,
  );
  const downloaded = await readDownloadedMods(serverPath);
  // Relu après le réseau : un changement fait entre-temps est pris en compte.
  const mods = [...readEntries().values()].map(({ entry, enabled }) =>
    listedMod(entry, enabled, workshop, downloaded),
  );
  const { used, unreadable } = usedModIds(ctx, serverId, downloaded);
  // Dépendances illisibles : un mod « hors liste » pourrait en être une.
  const notListed =
    unreadable.length > 0
      ? []
      : [...downloaded].filter(([id]) => !used.has(id));
  return { mods, notListed, failed: workshop.failed, serverPath };
}
