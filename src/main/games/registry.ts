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
import { arkConfigDir } from "./ark/savedDir";
import { prepareArkStart } from "./ark/startChecks";
import { readGameUserSettings } from "./ark/gameUserSettingsIni";
import { ARK_LOG_NOISE } from "./ark/logNoise";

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
} satisfies Record<GameType, { exeName: string }>;

/** Jeux supportés, dans l'ordre de détection d'un dossier existant. */
export const GAME_TYPES = Object.keys(GAME_SERVER_CONFIGS) as GameType[];

export const getGameServerConfig = (type: GameType) =>
  GAME_SERVER_CONFIGS[type];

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

const ARGS: Record<GameType, (cfg: ServerConfig) => string[]> = {
  palworld: (cfg) => palworldServerConfig.buildArgs(cfg.launchArgs),
  valheim: (cfg) => valheimServerConfig.buildArgs(cfg.valheimConfig),
  astroneer: (cfg) => astroneerServerConfig.buildArgs(cfg.astroneerConfig),
  dragonwilds: (cfg) =>
    dragonwildsServerConfig.buildArgs(cfg.dragonwildsConfig),
  enshrouded: (cfg) => enshroudedServerConfig.buildArgs(cfg.enshroudedConfig),
  ark: (serverConfig) => arkServerConfig.buildArgs(serverConfig.arkConfig),
};

export function buildGameArgs(gameType: GameType, cfg: ServerConfig): string[] {
  return ARGS[gameType](cfg);
}

// Fichier de log que le jeu écrit lui-même, suivi par Nexum à la place de
// stdout quand celui-ci est incomplet (Dragonwilds).
const LOG_FILES: Partial<
  Record<GameType, (serverPath: string, cfg: ServerConfig) => string>
> = {
  dragonwilds: (p) => dragonwildsServerConfig.getLogFilePath(p),
  ark: (serverPath, cfg) =>
    arkServerConfig.getLogFilePath(serverPath, cfg.arkConfig),
};

export function getGameLogFile(
  gameType: GameType,
  serverPath: string,
  cfg: ServerConfig,
): string | undefined {
  return LOG_FILES[gameType]?.(serverPath, cfg);
}

// Processus d'un serveur quand plusieurs serveurs d'un même jeu partagent un
// dossier : ARK, un dossier de données par serveur (`-saveddirsuffix=`), sinon
// l'un adoptait le processus de l'autre. Ligne de commande illisible : accepté.
const PROCESS_COMMANDS: Partial<
  Record<GameType, (cfg: ServerConfig, command: string) => boolean>
> = {
  ark: (cfg, command) =>
    (
      /-saveddirsuffix=([A-Za-z0-9_]*)/i.exec(command)?.[1] ?? ""
    ).toLowerCase() === cfg.arkConfig.savedDirSuffix.toLowerCase(),
};

export function matchesGameCommand(
  gameType: GameType,
  cfg: ServerConfig,
  command: string | undefined,
): boolean {
  const matches = PROCESS_COMMANDS[gameType];
  return !matches || !command || matches(cfg, command);
}

// Lignes techniques masquées à l'écran (fichier de session et export bruts).
const LOG_NOISE: Partial<Record<GameType, LogNoiseRules>> = {
  enshrouded: ENSHROUDED_LOG_NOISE,
  ark: ARK_LOG_NOISE,
};

export function getGameLogNoise(gameType: GameType): LogNoiseRules | undefined {
  return LOG_NOISE[gameType];
}

export interface LaunchSpec {
  exeName: string;
  args: string[];
  env: Record<string, string>;
  logFile?: string;
  logNoise?: LogNoiseRules;
  /**
   * Exécuté par ServerManager.start avant CHAQUE lancement, relance après
   * plantage comprise. Renvoie un message pour refuser le démarrage.
   */
  prepare?: () => string | null;
  /** Ligne du log qui dit que le serveur est joignable (démarrage bloqué). */
  readyLine?: RegExp;
}

// Ligne « serveur prêt » vérifiée sur une vraie install (voir le CLAUDE.md
// du jeu). Un jeu sans ligne connue n'a pas la relance d'un démarrage
// bloqué : un faux « pas prêt » tuerait un serveur sain.
const READY_LINES: Partial<Record<GameType, RegExp>> = {
  ark: /Server has completed startup and is now advertising for join/,
  enshrouded: /\[Session\] 'HostOnline' \(up\)!/,
};

const PREPARE: Partial<
  Record<GameType, (serverPath: string, cfg: ServerConfig) => string | null>
> = {
  dragonwilds: (p, cfg) => prepareDragonwildsStart(p, cfg.dragonwildsConfig),
  enshrouded: (p) => prepareEnshroudedStart(p),
  ark: (serverPath, cfg) =>
    prepareArkStart(arkConfigDir(serverPath, cfg.arkConfig.savedDirSuffix)),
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
  return {
    exeName: GAME_SERVER_CONFIGS[gameType].exeName,
    args: buildGameArgs(gameType, cfg),
    env: getGameEnv(gameType),
    logFile: getGameLogFile(gameType, serverPath, cfg),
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
const SEARCH_NAMES: Partial<
  Record<GameType, (serverPath: string, cfg: ServerConfig) => string>
> = {
  dragonwilds: (p) => readDedicatedServerIni(p).DefaultWorldName,
  enshrouded: (p) => {
    try {
      return readEnshroudedSettings(p).name;
    } catch {
      return "";
    }
  },
  ark: (serverPath, cfg) =>
    readGameUserSettings(arkConfigDir(serverPath, cfg.arkConfig.savedDirSuffix))
      .SessionName,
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

export function getGameSearchName(
  gameType: GameType,
  serverPath: string,
  cfg: ServerConfig,
): string | undefined {
  return SEARCH_NAMES[gameType]?.(serverPath, cfg) || undefined;
}
