import type { ArmaReforgerListedMod } from "../../../../shared/types";
import { ARMA_REFORGER_SCENARIOS } from "../../../../shared/armaReforgerConfig";
import { readSettings } from "../configJson";
import { fetchWorkshopMods } from "./workshopMods";

/**
 * Scénario choisi (page Config) que plus rien ne fournit : ni le jeu, ni un
 * mod actif, ni une de leurs dépendances. Le serveur refuse alors de démarrer
 * (« Unable to read the mission header », vérifié). null si tout va bien ou
 * si une fiche manque pour en être sûr.
 */
export async function findMissingScenario(
  serverPath: string,
  mods: ArmaReforgerListedMod[],
): Promise<string | null> {
  const { scenarioId } = readSettings(serverPath);
  if (ARMA_REFORGER_SCENARIOS.some((scenario) => scenario.id === scenarioId))
    return null;
  const active = mods.filter((mod) => mod.enabled);
  const provides = (scenarios: { id: string }[] | undefined) =>
    scenarios?.some((scenario) => scenario.id === scenarioId) === true;
  if (active.some((mod) => provides(mod.workshop?.scenarios))) return null;
  if (active.some((mod) => !mod.workshop)) return null;
  // Cas rare : les fiches des dépendances ne sont lues que pour cette question.
  const { found, missing, failed } = await fetchWorkshopMods(
    active.flatMap((mod) =>
      (mod.workshop?.dependencies ?? []).map((dependency) => dependency.id),
    ),
  );
  if (failed || missing.size > 0) return null;
  return [...found.values()].some((mod) => provides(mod.scenarios))
    ? null
    : scenarioId;
}
