import type {
  GameType,
  LaunchArguments,
  ServerConfig,
} from "../../shared/types";
import { sanitizeLaunchArguments } from "../../shared/launchArguments";
import { launchArgumentsFromText } from "../../shared/launchArgumentsConvert";

// Anciens champs (texte libre `customArgs`, cases Palworld) remplacés par
// `launchArguments` : encore présents dans les configs enregistrées, les
// exports « Changer de PC » et les archives d'un serveur.
interface LegacyLaunchFields {
  customArgs?: unknown;
  publicLobby?: unknown;
  performanceFlags?: unknown;
  launchArguments?: unknown;
}

function fromLegacy(
  gameType: GameType,
  legacy: LegacyLaunchFields,
): LaunchArguments {
  const text = typeof legacy.customArgs === "string" ? legacy.customArgs : "";
  const launchArguments = launchArgumentsFromText(gameType, text);
  if (legacy.publicLobby === true) launchArguments.known.publiclobby = "";
  if (legacy.performanceFlags === true) launchArguments.known.performance = "";
  return launchArguments;
}

/**
 * Partie de config d'un jeu (lue ou reçue en patch) : `launchArguments`
 * assaini, ou déduit des anciens champs, qui sont retirés. Sans aucun des
 * deux, rien n'est ajouté (un patch qui ne touche pas aux arguments les
 * garde).
 */
export function normalizeLaunchArguments<T extends object>(
  gameType: GameType,
  part: T | undefined,
): Partial<T> {
  if (!part) return {};
  const {
    customArgs,
    publicLobby,
    performanceFlags,
    launchArguments,
    ...rest
  } = part as LegacyLaunchFields & Record<string, unknown>;
  const legacy = { customArgs, publicLobby, performanceFlags };
  const hasLegacy = Object.values(legacy).some((value) => value !== undefined);
  if (launchArguments === undefined && !hasLegacy) return rest as Partial<T>;
  const normalized: Record<string, unknown> = {
    ...rest,
    launchArguments:
      launchArguments !== undefined
        ? sanitizeLaunchArguments(gameType, launchArguments)
        : fromLegacy(gameType, legacy),
  };
  return normalized as Partial<T>;
}

type GameConfigs = Pick<
  ServerConfig,
  | "launchArgs"
  | "valheimConfig"
  | "astroneerConfig"
  | "dragonwildsConfig"
  | "enshroudedConfig"
  | "arkConfig"
  | "armaReforgerConfig"
>;

const GAME_OF_CONFIG: Record<keyof GameConfigs, GameType> = {
  launchArgs: "palworld",
  valheimConfig: "valheim",
  astroneerConfig: "astroneer",
  dragonwildsConfig: "dragonwilds",
  enshroudedConfig: "enshrouded",
  arkConfig: "ark",
  armaReforgerConfig: "armareforger",
};

/**
 * Configs de lancement des jeux : `base` (défauts ou config enregistrée)
 * complétée par `patch` (config lue ou modifications reçues), arguments
 * migrés et assainis.
 */
export function mergeGameConfigs(
  base: GameConfigs,
  patch: Partial<ServerConfig>,
): GameConfigs {
  const merged: Partial<Record<keyof GameConfigs, object>> = {};
  for (const key of Object.keys(GAME_OF_CONFIG) as (keyof GameConfigs)[]) {
    merged[key] = {
      ...base[key],
      ...normalizeLaunchArguments(GAME_OF_CONFIG[key], patch[key]),
    };
  }
  return merged as GameConfigs;
}
