import type {
  CpuPriority,
  Server,
  ServerConfig,
  TransferServerPaths,
} from "../../shared/types";
import { DEFAULT_SERVER_CONFIG } from "../servers/ServerConfigStore";
import { GAME_TYPES } from "../games/registry";
import { sanitizeArkLaunch } from "../games/ark/launchConfig";
import { withRestartDefaults } from "../servers/restartDefaults";
import {
  launchArgumentsPatch,
  mergeGameConfigs,
} from "../servers/launchArgumentsMigration";
import { AppError } from "../utils/appError";
import { isRecord as isObj } from "../utils/isRecord";
import { CPU_PRIORITIES } from "../../shared/processTuning";
import { sanitizeArkProfileBackup } from "../../shared/arkProfiles";
import { sanitizeConfigBackup } from "../../shared/configBackup";
import { sanitizeArmaReforgerMods } from "../../shared/armaReforgerMods";
import {
  inWatchdogRange,
  RAM_LIMIT_RANGE,
  STUCK_MINUTES_RANGE,
} from "../../shared/watchdog";

// Version du format des deux fichiers (réglages et serveur). Un fichier d'une
// version plus récente est refusé (TRANSFER_FILE_TOO_NEW) : il peut contenir
// des champs que cette version ne sait pas appliquer.
export const TRANSFER_VERSION = 1;
export const SETTINGS_FORMAT = "nexum-settings";
export const SERVER_FORMAT = "nexum-server";

type ServerFields = Omit<Server, "id" | "createdAt" | "path">;

/** Un serveur dans un fichier d'export : sans id (un import en crée un neuf). */
export interface TransferServerEntry {
  server: ServerFields & { path: string };
  config: ServerConfig;
}

type Obj = Record<string, unknown>;

const invalid = () => new AppError("TRANSFER_FILE_INVALID");

/** Vérifie format et version ; renvoie l'objet racine. */
export function checkHeader(raw: unknown, format: string): Obj {
  if (!isObj(raw) || raw.format !== format) throw invalid();
  if (typeof raw.version !== "number") throw invalid();
  if (raw.version > TRANSFER_VERSION)
    throw new AppError("TRANSFER_FILE_TOO_NEW");
  return raw;
}

export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw invalid();
  }
}

/**
 * Garde seulement les clés connues de `defaults`, du même type : un fichier
 * modifié à la main ne peut pas glisser une valeur que le code ne sait pas
 * lire. Les clés absentes reprennent leur valeur par défaut à l'écriture
 * (`ServerConfigStore.update` fusionne).
 */
function pickLike<T extends Obj>(defaults: T, raw: unknown): Partial<T> {
  if (!isObj(raw)) return {};
  const picked: Obj = {};
  for (const [key, defaultValue] of Object.entries(defaults)) {
    const value = raw[key];
    if (isObj(defaultValue))
      picked[key] = { ...defaultValue, ...pickLike(defaultValue, value) };
    else if (typeof value === typeof defaultValue) picked[key] = value;
  }
  return picked as Partial<T>;
}

export function parseServerEntry(raw: unknown): TransferServerEntry {
  if (!isObj(raw) || !isObj(raw.server)) throw invalid();
  const server = raw.server;
  if (typeof server.name !== "string" || typeof server.path !== "string")
    throw invalid();
  if (!GAME_TYPES.includes(server.gameType as Server["gameType"]))
    throw invalid();
  const filtered = {
    ...DEFAULT_SERVER_CONFIG,
    ...pickLike(DEFAULT_SERVER_CONFIG as unknown as Obj, raw.config),
  } as ServerConfig;
  // ⚠️ pickLike vide `launchArguments.known` (défaut {}) et jette les anciens
  // champs (`customArgs`…) : les arguments bruts passent par leur propre
  // migration et validation (mergeGameConfigs → sanitizeLaunchArguments).
  const picked: ServerConfig = {
    ...filtered,
    ...mergeGameConfigs(filtered, launchArgumentsPatch(raw.config)),
  };
  // La carte ARK finit dans un chemin (dossier du monde) et dans la ligne de
  // commande : valeurs hors format remplacées par celles par défaut.
  // ⚠️ pickLike vide un dictionnaire dont le défaut est {} (aucune clé à
  // garder) : les options de lancement brutes passent par leur propre
  // validation (sanitizeArkLaunch → sanitizeLaunchOptions).
  const rawArkConfig = isObj(raw.config) ? raw.config.arkConfig : undefined;
  // ⚠️ pickLike garderait les heures par défaut et jetterait l'ancienne forme
  // (`time`, `warningMinutes`, jusqu'à la 0.25) : le redémarrage passe par
  // sa propre migration et validation.
  const rawRestart = isObj(raw.config) ? raw.config.restart : undefined;
  const config: ServerConfig = {
    ...picked,
    restart: withRestartDefaults(isObj(rawRestart) ? rawRestart : undefined),
    arkProfileBackup: sanitizeArkProfileBackup(picked.arkProfileBackup),
    configBackup: sanitizeConfigBackup(picked.configBackup),
    arkConfig: sanitizeArkLaunch({
      ...picked.arkConfig,
      launchOptions: isObj(rawArkConfig)
        ? (rawArkConfig.launchOptions as Record<string, string>)
        : {},
    }),
    // Même raison (`modScenarios`, défaut {}), et mods désactivés validés.
    armaReforgerConfig: {
      ...picked.armaReforgerConfig,
      ...sanitizeArmaReforgerMods(
        isObj(raw.config) ? raw.config.armaReforgerConfig : undefined,
      ),
    },
  };
  return {
    server: {
      name: server.name,
      gameType: server.gameType as Server["gameType"],
      path: server.path,
      color: typeof server.color === "string" ? server.color : null,
      autoStart: server.autoStart === true,
      autoRestart: server.autoRestart === true,
      // Valeur hors bornes (fichier modifié à la main) : option désactivée.
      stuckStartMinutes: inWatchdogRange(
        server.stuckStartMinutes,
        STUCK_MINUTES_RANGE,
      )
        ? server.stuckStartMinutes
        : undefined,
      ramLimitGb: inWatchdogRange(server.ramLimitGb, RAM_LIMIT_RANGE)
        ? server.ramLimitGb
        : undefined,
      // Pas les cœurs : propres à la machine (un autre PC n'a pas les mêmes).
      cpuPriority: CPU_PRIORITIES.includes(server.cpuPriority as CpuPriority)
        ? (server.cpuPriority as CpuPriority)
        : undefined,
    },
    config,
  };
}

/** Mots de passe stockés par Nexum (pas ceux des fichiers du jeu). */
export function stripPasswords(config: ServerConfig): ServerConfig {
  return {
    ...config,
    valheimConfig: { ...config.valheimConfig, password: "" },
    dragonwildsConfig: { ...config.dragonwildsConfig, adminPassword: "" },
  };
}

export function toServerEntry(
  server: Server,
  config: ServerConfig,
  includePasswords: boolean,
): TransferServerEntry {
  const {
    name,
    gameType,
    path,
    color,
    autoStart,
    autoRestart,
    stuckStartMinutes,
    ramLimitGb,
    cpuPriority,
  } = server;
  return {
    server: {
      name,
      gameType,
      path,
      color,
      autoStart,
      autoRestart,
      stuckStartMinutes,
      ramLimitGb,
      cpuPriority,
    },
    config: includePasswords ? config : stripPasswords(config),
  };
}

export const entryPaths = (
  entry: TransferServerEntry,
): TransferServerPaths => ({
  path: entry.server.path,
  backupDir: entry.config.backup.backupDir,
  savedir: entry.config.valheimConfig.savedir,
  logFile: entry.config.valheimConfig.logFile,
});

/** Config de l'entrée avec les dossiers confirmés sur le nouveau PC. */
export const configWithPaths = (
  config: ServerConfig,
  paths: TransferServerPaths,
): ServerConfig => ({
  ...config,
  backup: { ...config.backup, backupDir: paths.backupDir.trim() },
  valheimConfig: {
    ...config.valheimConfig,
    savedir: paths.savedir.trim(),
    logFile: paths.logFile.trim(),
  },
});

/** Nom de fichier sûr pour Windows (nom du serveur dans le nom du ZIP). */
export const safeFileName = (name: string): string =>
  name.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").trim() || "server";

export const dateStamp = (): string => new Date().toISOString().slice(0, 10);
