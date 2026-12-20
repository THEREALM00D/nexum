import { join } from "path";
import type { GameType, ServerConfig } from "../../shared/types";
import { palworldServerConfig } from "./palworld/serverConfig";
import { valheimServerConfig } from "./valheim/serverConfig";
import { astroneerServerConfig } from "./astroneer/serverConfig";
import { dragonwildsServerConfig } from "./dragonwilds/serverConfig";
import { prepareDragonwildsStart } from "./dragonwilds/startChecks";
import { enshroudedServerConfig } from "./enshrouded/serverConfig";
import { prepareEnshroudedStart } from "./enshrouded/startChecks";
import { readSettings as readEnshroudedSettings } from "./enshrouded/serverJson";
import { readDedicatedServerIni } from "./dragonwilds/dedicatedServerIni";
import type { PalConfigParser } from "./palworld/PalConfigParser";
import type { AstroConfigParser } from "./astroneer/AstroConfigParser";
import type { StopConfig } from "../server/ServerManager";
import type { GamePort } from "./ports";
import type { LogNoiseRules } from "../logs/logNoise";
import { ENSHROUDED_LOG_NOISE } from "./enshrouded/logNoise";
import { arkServerConfig } from "./ark/serverConfig";
import { prepareArkStart } from "./ark/startChecks";
import { serverApiLauncher } from "./ark/serverApi";
import { readGameUserSettings } from "./ark/gameUserSettingsIni";
import { ARK_LOG_NOISE } from "./ark/logNoise";
import { armaReforgerServerConfig } from "./armareforger/serverConfig";
import { prepareArmaReforgerStart } from "./armareforger/startChecks";
import { readSettings as readArmaReforgerSettings } from "./armareforger/configJson";
import { ARMA_REFORGER_LOG_NOISE } from "./armareforger/logNoise";
import type { LogFileSource } from "../logs/LogFileTailer";

// Chaque traitement par jeu est un Record<GameType, …> : ajouter un jeu à
// `GameType` fait échouer le typecheck tant qu'il manque une entrée (avant,
// des if/else retombaient sans bruit sur le comportement Palworld).
const GAME_SERVER_CONFIGS = {
  palworld: palworldServerConfig,
  valheim: valheimServerConfig,
  astroneer: astroneerServerConfig,
  dragonwilds: dragonwildsServerConfig,
  enshrouded: enshroudedServerConfig,
  ark: arkServerConfig,
  armareforger: armaReforgerServerConfig,
} satisfies Record<GameType, { exeName: string }>;

/** Jeux supportés, dans l'ordre de détection d'un dossier existant. */
export const GAME_TYPES = Object.keys(GAME_SERVER_CONFIGS) as GameType[];

export const getGameServerConfig = (type: GameType) =>
  GAME_SERVER_CONFIGS[type];

// Jeux dont `exeName` n'est qu'un lanceur : le programme qui ouvre les ports,
// donc celui que visent les règles de pare-feu créées par Windows (vérifié).
const NETWORK_EXES: Partial<Record<GameType, string>> = {
  palworld: join(
    "Pal",
    "Binaries",
    "Win64",
    "PalServer-Win64-Shipping-Cmd.exe",
  ),
  astroneer: join(
    "Astro",
    "Binaries",
    "Win64",
    "AstroServer-Win64-Shipping.exe",
  ),
  dragonwilds: join(
    "RSDragonwilds",
    "Binaries",
    "Win64",
    "RSDragonwildsServer-Win64-Shipping.exe",
  ),
};

/** Programme qui ouvre les ports du serveur, relatif à son dossier. */
export const getGameNetworkExe = (type: GameType): string =>
  NETWORK_EXES[type] ?? GAME_SERVER_CONFIGS[type].exeName;

/** Parseurs de config dont dépendent les ports / l'arrêt de certains jeux. */
export interface GameConfigReaders {
  palworld: PalConfigParser;
  astroneer: AstroConfigParser;
}

// Variables d'environnement à passer au process serveur (ex : SteamAppId pour
// Valheim). Vide pour les jeux qui n'en ont pas besoin.
export function getGameEnv(type: GameType): Record<string, string> {
  const cfg = GAME_SERVER_CONFIGS[type] as { env?: Record<string, string> };
  return cfg.env ?? {};
}

const ARGS: Record<
  GameType,
  (serverConfig: ServerConfig, serverPath: string) => string[]
> = {
  palworld: (serverConfig) =>
    palworldServerConfig.buildArgs(serverConfig.launchArgs),
  valheim: (serverConfig) =>
    valheimServerConfig.buildArgs(serverConfig.valheimConfig),
  astroneer: (serverConfig) =>
    astroneerServerConfig.buildArgs(serverConfig.astroneerConfig),
  dragonwilds: (serverConfig) =>
    dragonwildsServerConfig.buildArgs(serverConfig.dragonwildsConfig),
  enshrouded: (serverConfig) =>
    enshroudedServerConfig.buildArgs(serverConfig.enshroudedConfig),
  ark: (serverConfig) => arkServerConfig.buildArgs(serverConfig.arkConfig),
  armareforger: (serverConfig, serverPath) =>
    armaReforgerServerConfig.buildArgs(
      serverPath,
      serverConfig.armaReforgerConfig,
    ),
};

export function buildGameArgs(
  gameType: GameType,
  serverConfig: ServerConfig,
  serverPath: string,
): string[] {
  return ARGS[gameType](serverConfig, serverPath);
}

// Fichier de log que le jeu écrit lui-même, suivi par Nexum à la place de
// stdout quand celui-ci est incomplet (Dragonwilds, Arma Reforger).
const LOG_FILES: Partial<
  Record<GameType, (serverPath: string) => LogFileSource>
> = {
  dragonwilds: (p) => dragonwildsServerConfig.getLogFilePath(p),
  ark: (serverPath) => arkServerConfig.getLogFilePath(serverPath),
  armareforger: (serverPath) => armaReforgerServerConfig.getLogFile(serverPath),
};

export function getGameLogFile(
  gameType: GameType,
  serverPath: string,
): LogFileSource | undefined {
  return LOG_FILES[gameType]?.(serverPath);
}

// Lignes techniques masquées à l'écran (fichier de session et export bruts).
const LOG_NOISE: Partial<Record<GameType, LogNoiseRules>> = {
  enshrouded: ENSHROUDED_LOG_NOISE,
  ark: ARK_LOG_NOISE,
  armareforger: ARMA_REFORGER_LOG_NOISE,
};

export function getGameLogNoise(gameType: GameType): LogNoiseRules | undefined {
  return LOG_NOISE[gameType];
}

export interface LaunchSpec {
  exeName: string;
  args: string[];
  env: Record<string, string>;
  logFile?: LogFileSource;
  /**
   * stderr déjà recopié dans `logFile` (Arma Reforger : avertissements et
   * erreurs) : lu sans être affiché, sinon chaque ligne sortait deux fois.
   */
  stderrInLogFile?: boolean;
  logNoise?: LogNoiseRules;
  /**
   * Exécuté par ServerManager.start avant CHAQUE lancement, relance après
   * plantage comprise. Renvoie un message pour refuser le démarrage.
   */
  prepare?: () => string | null;
  /** Ligne du log qui dit que le serveur est joignable (démarrage bloqué). */
  readyLine?: RegExp;
  /**
   * Lanceur qui sort avec 0 même quand le jeu plante (ServerAPI d'ARK) :
   * une fin que Nexum n'a pas demandée compte comme un plantage.
   */
  exitCodeUnreliable?: boolean;
}

// Jeux dont le fichier de log suivi contient aussi tout stderr (vérifié).
const STDERR_IN_LOG_FILE: Partial<Record<GameType, true>> = {
  armareforger: true,
};

// Lanceur à utiliser à la place de `exeName` (null = l'exe du jeu).
const LAUNCHERS: Partial<
  Record<GameType, (serverPath: string, config: ServerConfig) => string | null>
> = {
  ark: (serverPath, config) => serverApiLauncher(serverPath, config.arkConfig),
};

// Ligne « serveur prêt » vérifiée sur une vraie install (voir le CLAUDE.md
// du jeu). Un jeu sans ligne connue n'a pas la relance d'un démarrage
// bloqué : un faux « pas prêt » tuerait un serveur sain.
const READY_LINES: Partial<Record<GameType, RegExp>> = {
  ark: /Server has completed startup and is now advertising for join/,
  enshrouded: /\[Session\] 'HostOnline' \(up\)!/,
  armareforger: /Entered online game state\./,
};

const PREPARE: Partial<
  Record<GameType, (serverPath: string, cfg: ServerConfig) => string | null>
> = {
  dragonwilds: (p, cfg) => prepareDragonwildsStart(p, cfg.dragonwildsConfig),
  enshrouded: (p) => prepareEnshroudedStart(p),
  ark: (serverPath) => prepareArkStart(serverPath),
  armareforger: (serverPath) => prepareArmaReforgerStart(serverPath),
};

/**
 * Tout ce qu'il faut pour lancer un serveur. Source unique pour le bouton
 * Démarrer, le redémarrage (manuel ou planifié) et le démarrage automatique.
 */
export function getLaunchSpec(
  gameType: GameType,
  serverPath: string,
  cfg: ServerConfig,
): LaunchSpec {
  const launcher = LAUNCHERS[gameType]?.(serverPath, cfg) ?? null;
  return {
    exeName: launcher ?? GAME_SERVER_CONFIGS[gameType].exeName,
    exitCodeUnreliable: launcher !== null,
    args: buildGameArgs(gameType, cfg, serverPath),
    env: getGameEnv(gameType),
    logFile: getGameLogFile(gameType, serverPath),
    stderrInLogFile: STDERR_IN_LOG_FILE[gameType] === true,
    logNoise: getGameLogNoise(gameType),
    prepare: PREPARE[gameType]
      ? () => PREPARE[gameType]!(serverPath, cfg)
      : undefined,
    readyLine: READY_LINES[gameType],
  };
}

const SAVE_PATHS: Record<
  GameType,
  (serverPath: string, cfg: ServerConfig) => string
> = {
  palworld: (p) => join(p, "Pal", "Saved", "SaveGames"),
  valheim: (_, cfg) => valheimServerConfig.getSavePath(cfg.valheimConfig),
  astroneer: (p) => astroneerServerConfig.getSavePath(p),
  dragonwilds: (p) => dragonwildsServerConfig.getSavePath(p),
  enshrouded: (p) => enshroudedServerConfig.getSavePath(p),
  ark: (serverPath, serverConfig) =>
    arkServerConfig.getSavePath(serverPath, serverConfig.arkConfig),
  armareforger: (serverPath) =>
    armaReforgerServerConfig.getSavePath(serverPath),
};

/** Dossier de sauvegarde source pour le backup. */
export function getGameSavePath(
  gameType: GameType,
  serverPath: string,
  cfg: ServerConfig,
): string {
  return SAVE_PATHS[gameType](serverPath, cfg);
}

const STOP_CONFIGS: Record<
  GameType,
  (
    serverPath: string,
    palParser: PalConfigParser,
    serverConfig: ServerConfig,
  ) => StopConfig
> = {
  palworld: (p, parser) => palworldServerConfig.getStopConfig(p, parser),
  valheim: () => valheimServerConfig.getStopConfig(),
  astroneer: () => astroneerServerConfig.getStopConfig(),
  dragonwilds: () => dragonwildsServerConfig.getStopConfig(),
  enshrouded: () => enshroudedServerConfig.getStopConfig(),
  ark: (serverPath, _palParser, serverConfig) =>
    arkServerConfig.getStopConfig(serverPath, serverConfig.arkConfig),
  armareforger: () => armaReforgerServerConfig.getStopConfig(),
};

export function getGameStopConfig(
  gameType: GameType,
  serverPath: string,
  configParser: PalConfigParser,
  serverConfig: ServerConfig,
): StopConfig {
  return STOP_CONFIGS[gameType](serverPath, configParser, serverConfig);
}

const PORTS: Record<
  GameType,
  (
    serverPath: string,
    cfg: ServerConfig,
    readers: GameConfigReaders,
  ) => GamePort[]
> = {
  palworld: (p, _, r) => palworldServerConfig.getPorts(p, r.palworld),
  valheim: (_, cfg) => valheimServerConfig.getPorts(cfg.valheimConfig),
  astroneer: (p, _, r) => astroneerServerConfig.getPorts(p, r.astroneer),
  dragonwilds: (_, cfg) =>
    dragonwildsServerConfig.getPorts(cfg.dragonwildsConfig),
  enshrouded: (p) => enshroudedServerConfig.getPorts(p),
  ark: (_serverPath, serverConfig) =>
    arkServerConfig.getPorts(serverConfig.arkConfig),
  armareforger: (serverPath) => armaReforgerServerConfig.getPorts(serverPath),
};

/** Ports ouverts par un serveur (conflits de ports, carte « Rejoindre »). */
export function getGamePorts(
  gameType: GameType,
  serverPath: string,
  cfg: ServerConfig,
  readers: GameConfigReaders,
): GamePort[] {
  return PORTS[gameType](serverPath, cfg, readers);
}

// Nom sous lequel les joueurs cherchent le serveur dans le jeu (carte
// « Rejoindre ») : Dragonwilds, le monde dans « Mondes → Public » (sensible
// à la casse) ; Enshrouded, le serveur dans la liste « dédiés ».
const SEARCH_NAMES: Partial<Record<GameType, (serverPath: string) => string>> =
  {
    dragonwilds: (p) => readDedicatedServerIni(p).DefaultWorldName,
    enshrouded: (p) => {
      try {
        return readEnshroudedSettings(p).name;
      } catch {
        return "";
      }
    },
    ark: (serverPath) => readGameUserSettings(serverPath).SessionName,
    armareforger: (serverPath) => {
      try {
        return readArmaReforgerSettings(serverPath).name;
      } catch {
        return "";
      }
    },
  };

// Fichiers du dossier des mondes à mettre dans une sauvegarde (défaut : tous).
const BACKUP_FILTERS: Partial<
  Record<GameType, (entryName: string) => boolean>
> = {
  ark: arkServerConfig.keepWorldFile,
};

export function getGameBackupFilter(
  gameType: GameType,
): ((entryName: string) => boolean) | undefined {
  return BACKUP_FILTERS[gameType];
}

// Jeux qui écrivent un code de connexion directe dans leur log à chaque
// démarrage (Arma Reforger : « Direct Join Code: … »), repris par la carte
// Rejoindre.
const DIRECT_JOIN_CODE: Partial<Record<GameType, true>> = {
  armareforger: true,
};

export const hasDirectJoinCode = (gameType: GameType): boolean =>
  DIRECT_JOIN_CODE[gameType] === true;

export function getGameSearchName(
  gameType: GameType,
  serverPath: string,
): string | undefined {
  return SEARCH_NAMES[gameType]?.(serverPath) || undefined;
}
