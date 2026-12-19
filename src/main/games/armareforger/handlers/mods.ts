import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import type {
  ArmaReforgerListedMod,
  ArmaReforgerModEntry,
  ArmaReforgerModSearchParams,
  ArmaReforgerModsState,
  ArmaReforgerWorkshopMod,
} from "../../../../shared/types";
import { appError } from "../../../utils/appError";
import { fetchWorkshopMod } from "../mods/workshopPage";
import { searchWorkshop } from "../mods/workshopSearch";
import {
  disabledEntries,
  readModEntries,
  toRaw,
  writeModEntries,
} from "../mods/modEntries";
import { listMods } from "../mods/modsState";
import { findMissingScenario } from "../mods/missingScenario";
import { parseArmaReforgerModId } from "../../../../shared/armaReforgerMods";
import { withSizes } from "../mods/addonsFolder";

type Result = { success: boolean; error?: string };

const failed = (error: string): Result => ({ success: false, error });

const EMPTY_STATE: ArmaReforgerModsState = {
  mods: [],
  downloadedNotListed: [],
  workshopIncomplete: false,
  missingScenario: null,
};

/** Scénarios des mods gardés pour la page Config (sans réseau), écrits
 * seulement s'ils changent : la liste est relue à chaque changement de statut. */
function keepScenarios(
  ctx: IpcContext,
  serverId: string,
  mods: ArmaReforgerListedMod[],
): void {
  // Serveur supprimé pendant la lecture du Workshop : ne pas recréer sa config.
  if (!ctx.getServerPath(serverId)) return;
  const known = ctx.getArmaReforgerConfig(serverId).modScenarios;
  const modScenarios = Object.fromEntries(
    mods
      .map((mod) => [
        mod.modId,
        mod.workshop?.scenarios ?? known[mod.modId] ?? [],
      ])
      .filter(([, scenarios]) => scenarios.length > 0),
  );
  if (JSON.stringify(modScenarios) !== JSON.stringify(known))
    ctx.updateArmaReforgerConfig(serverId, { modScenarios });
}

// Liste dans config.json (actifs) et dans la config de Nexum (désactivés),
// lue par le serveur au démarrage : pas de verrou serveur lancé, la page dit
// que ça s'applique au prochain démarrage. serverId toujours explicite.
export function registerArmaReforgerModsHandlers(ctx: IpcContext): void {
  ipcMain.handle(
    "armareforgermods:list",
    async (
      _,
      serverId: string,
      retryWorkshop: boolean,
    ): Promise<ArmaReforgerModsState> => {
      if (!ctx.getServerPath(serverId)) return EMPTY_STATE;
      const state = await listMods(ctx, serverId, retryWorkshop);
      keepScenarios(ctx, serverId, state.mods);
      return {
        mods: state.mods,
        downloadedNotListed: await withSizes(state.serverPath, state.notListed),
        workshopIncomplete: state.failed,
        missingScenario: await findMissingScenario(
          state.serverPath,
          state.mods,
        ),
      };
    },
  );

  // Ajout en fin de liste, actif. Le mod est cherché sur le Workshop : un ID
  // inconnu empêche le serveur de démarrer (« Addon was not found on
  // workshop », vérifié). Workshop injoignable : ajouté quand même.
  ipcMain.handle(
    "armareforgermods:add",
    async (_, serverId: string, input: string): Promise<Result> => {
      const modId = parseArmaReforgerModId(input);
      if (!modId) {
        return failed(
          appError("ARMA_REFORGER_MOD_ID_INVALID", { value: input }),
        );
      }
      const serverPath = ctx.getServerPath(serverId);
      if (!serverPath) return failed(appError("NO_SERVER_PATH"));
      const listedName = () => {
        const { disabledMods } = ctx.getArmaReforgerConfig(serverId);
        const found = [
          ...readModEntries(serverPath).mods,
          ...disabledEntries(disabledMods),
        ].find((mod) => mod.entry.modId === modId);
        return found ? found.entry.name || modId : null;
      };
      const already = listedName();
      if (already)
        return failed(
          appError("ARMA_REFORGER_MOD_DUPLICATE", { name: already }),
        );
      let workshop: ArmaReforgerWorkshopMod | null | undefined;
      try {
        workshop = await fetchWorkshopMod(modId);
      } catch {
        workshop = undefined;
      }
      if (workshop === null) {
        return failed(appError("ARMA_REFORGER_MOD_NOT_FOUND", { id: modId }));
      }
      // Relu après l'appel réseau : un ajout fait entre-temps n'est pas doublé.
      const listedMeanwhile = listedName();
      if (listedMeanwhile) {
        return failed(
          appError("ARMA_REFORGER_MOD_DUPLICATE", { name: listedMeanwhile }),
        );
      }
      try {
        const { mods, unreadable } = readModEntries(serverPath);
        const entry: ArmaReforgerModEntry = {
          modId,
          name: workshop?.name || modId,
        };
        writeModEntries(
          serverPath,
          [...mods.map((mod) => mod.raw), toRaw(entry)],
          unreadable,
        );
      } catch (error) {
        return failed((error as Error).message);
      }
      return { success: true };
    },
  );

  // Onglet Parcourir : ne dépend d'aucun serveur.
  ipcMain.handle(
    "armareforgermods:search",
    (_, params: ArmaReforgerModSearchParams, pageIndex: number) =>
      searchWorkshop(params, pageIndex),
  );
}
