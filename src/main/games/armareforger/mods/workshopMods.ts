import type { ArmaReforgerWorkshopMod } from "../../../../shared/types";
import { cachedWorkshopMod, fetchWorkshopMod } from "./workshopPage";

// Pages lues en même temps : une longue liste ne fait pas attendre N × la
// durée d'une page, sans envoyer des dizaines de requêtes d'un coup.
const PARALLEL_FETCHES = 6;
// Workshop injoignable : pas de nouvel essai pendant ce temps, sinon chaque
// action de la page attendrait le délai réseau (10 s).
const RETRY_DELAY_MS = 60_000;
let retryAt = 0;

export interface WorkshopMods {
  found: Map<string, ArmaReforgerWorkshopMod>;
  /** Mods qui n'existent pas (ou plus) sur le Workshop. */
  missing: Set<string>;
  /** Vrai si une fiche n'a pas pu être lue et ne l'avait jamais été. */
  failed: boolean;
}

/**
 * Fiches du Workshop par ID. S'arrête à la première erreur réseau et se
 * rabat sur les fiches déjà lues, même expirées : la liste locale ne doit
 * pas attendre un site en panne. `force` : réessayer tout de suite.
 */
export async function fetchWorkshopMods(
  ids: string[],
  force = false,
): Promise<WorkshopMods> {
  const unique = [...new Set(ids)];
  const queue = [...unique];
  if (force) retryAt = 0;
  const worker = async () => {
    while (Date.now() >= retryAt) {
      const id = queue.shift();
      if (!id) return;
      try {
        await fetchWorkshopMod(id);
      } catch (error) {
        if ((error as Error).message.includes("NETWORK_ERROR"))
          retryAt = Date.now() + RETRY_DELAY_MS;
      }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL_FETCHES }, worker));

  const result: WorkshopMods = {
    found: new Map(),
    missing: new Set(),
    failed: false,
  };
  for (const id of unique) {
    const mod = cachedWorkshopMod(id);
    if (mod) result.found.set(id, mod);
    else if (mod === null) result.missing.add(id);
    else result.failed = true;
  }
  return result;
}
