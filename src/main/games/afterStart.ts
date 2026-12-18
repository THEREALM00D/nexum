import type { GameType } from "../../shared/types";
import type { IpcContext } from "../ipc/context";
import { destroyWildDinosAfterStart } from "./ark/wildDinos";
import { reportServerApiPlugins } from "./ark/serverApiReport";

type AfterStartTask = (ctx: IpcContext, serverId: string) => Promise<void>;

// Record<GameType, …> : un nouveau jeu dit s'il a une tâche à lancer une
// fois le serveur démarré.
const AFTER_START: Record<GameType, AfterStartTask | null> = {
  palworld: null,
  valheim: null,
  astroneer: null,
  dragonwilds: null,
  enshrouded: null,
  // Renouvellement des créatures sauvages (option de la page Planification)
  // et bilan des plugins ServerAPI.
  ark: async (ctx, serverId) => {
    await Promise.allSettled([
      destroyWildDinosAfterStart(ctx, serverId),
      reportServerApiPlugins(ctx, serverId),
    ]);
  },
  armareforger: null,
};

/**
 * Tâche propre au jeu après un démarrage réussi (bouton, démarrage auto,
 * redémarrage, relance après plantage). Non attendue, best-effort.
 */
export function runAfterStartTask(
  ctx: IpcContext,
  serverId: string,
  gameType: GameType,
): void {
  AFTER_START[gameType]?.(ctx, serverId).catch(() => {});
}
