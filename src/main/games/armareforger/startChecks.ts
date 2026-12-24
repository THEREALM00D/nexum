import { appError } from "../../utils/appError";
import { ensureConfigJson, readConfigJson } from "./configJson";
import { configJsonError } from "./configCheck";

/**
 * Exécuté avant CHAQUE démarrage (manuel, planifié, relance après plantage).
 * Le serveur ne crée pas config.json : Nexum écrit le fichier par défaut
 * s'il manque. Une valeur que le schéma du jeu refuse (fichier modifié à la
 * main) l'arrêterait aussitôt : on refuse de démarrer avec le même message
 * que la page Config, plus clair que l'erreur de schéma du log.
 */
export function prepareArmaReforgerStart(serverPath: string): string | null {
  try {
    ensureConfigJson(serverPath);
    const file = readConfigJson(serverPath);
    return file ? configJsonError(file.data) : null;
  } catch (error) {
    return (error as Error).message || appError("ARMA_REFORGER_CONFIG_INVALID");
  }
}
