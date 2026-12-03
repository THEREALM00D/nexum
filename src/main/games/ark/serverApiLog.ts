import { readdirSync, readFileSync, statSync } from "fs";
import { join } from "path";

// Un log par lancement, à côté du chargeur (vérifié, API 2.02).
const LOGS_DIR = join("ShooterGame", "Binaries", "Win64", "logs");
const LOG_NAME = /^ArkApi_\d+_.+\.log$/i;

/**
 * Log de ServerAPI (`ArkApi_<PID>_<date>.log`), null s'il n'y en a pas.
 * Date de création = heure du lancement (celle de modification est celle
 * de l'arrêt). Sans `after` : le plus récent. Avec : le premier créé à
 * partir de cette heure, car deux serveurs du même dossier partagent
 * `Win64/logs` et le plus récent peut être celui de l'autre.
 */
export function findServerApiLog(
  serverPath: string,
  after?: number,
): { path: string; createdAt: number } | null {
  const folder = join(serverPath, LOGS_DIR);
  let found: { path: string; createdAt: number } | null = null;
  try {
    for (const name of readdirSync(folder)) {
      if (!LOG_NAME.test(name)) continue;
      const path = join(folder, name);
      const stats = statSync(path);
      const createdAt = stats.birthtimeMs || stats.mtimeMs;
      if (after !== undefined && createdAt < after) continue;
      const better =
        !found ||
        (after === undefined
          ? createdAt > found.createdAt
          : createdAt < found.createdAt);
      if (better) found = { path, createdAt };
    }
  } catch {
    return null;
  }
  return found;
}

export interface ServerApiLog {
  apiVersion: string | null;
  /** Noms (`FullName`) des plugins chargés, en minuscules. */
  loaded: Set<string>;
  /** Dossier (en minuscules) → code d'erreur des plugins en échec. */
  failed: Map<string, number | null>;
  /** « Loaded all plugins » écrit : le chargement est terminé. */
  done: boolean;
}

/**
 * Lignes vérifiées : `ARK:SA Api V2.02`, `Loaded plugin <FullName>
 * V<version> (<description>)`, `Failed to load plugin - <dossier>` suivi
 * de `Error code: 1114` en début de ligne suivante, `Loaded all plugins`.
 */
export function parseServerApiLog(text: string): ServerApiLog {
  const log: ServerApiLog = {
    apiVersion: null,
    loaded: new Set(),
    failed: new Map(),
    done: false,
  };
  let lastFailed: string | null = null;
  for (const line of text.split(/\r?\n/)) {
    const version = /ARK:SA Api V(\S+)/.exec(line);
    if (version && !log.apiVersion) log.apiVersion = version[1];
    const loaded = /Loaded plugin (.+?) V[\d.]+ \(/.exec(line);
    if (loaded) log.loaded.add(loaded[1].toLowerCase());
    const errorCode = /^Error code: (\d+)/.exec(line.trim());
    if (errorCode && lastFailed)
      log.failed.set(lastFailed, Number(errorCode[1]));
    lastFailed = null;
    const failed = /Failed to load plugin - (.+)$/.exec(line.trim());
    if (failed) {
      lastFailed = failed[1].trim().toLowerCase();
      log.failed.set(lastFailed, null);
    }
    if (/Loaded all plugins/.test(line)) log.done = true;
  }
  return log;
}

export function readServerApiLog(path: string): ServerApiLog | null {
  try {
    return parseServerApiLog(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}
