import type { GameType, LaunchArguments } from "../../shared/types";
import {
  EMPTY_LAUNCH_ARGUMENTS,
  sanitizeLaunchArguments,
} from "../../shared/launchArguments";
import { AppError } from "../utils/appError";

/**
 * Carte des arguments reçue en un champ JSON d'une page à champs
 * (`ConfigPage` : Dragonwilds, Astroneer). Champ absent : `undefined`, les
 * arguments enregistrés restent ; "" = aucun argument ; JSON illisible :
 * `LAUNCH_ARGUMENTS_INVALID`, à lever avant toute écriture.
 */
export function launchArgumentsField(
  gameType: GameType,
  value: unknown,
): LaunchArguments | undefined {
  if (value === undefined) return undefined;
  if (value === "") return EMPTY_LAUNCH_ARGUMENTS;
  try {
    return sanitizeLaunchArguments(gameType, JSON.parse(String(value)));
  } catch {
    throw new AppError("LAUNCH_ARGUMENTS_INVALID");
  }
}
