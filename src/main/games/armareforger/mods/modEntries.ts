import type { ArmaReforgerModEntry } from "../../../../shared/types";
import {
  asJsonObject,
  writeJsonConfig,
  type JsonObject,
} from "../../../utils/jsonConfigFile";
import { NEW_FORMAT, configJsonPath, readConfigJson } from "../configJson";
import { defaultConfigJson } from "../defaults";
import { isArmaReforgerModId } from "../../../../shared/armaReforgerMods";

// Mods actifs = `game.mods` de config.json, lus par le serveur au démarrage.
// Les entrées gardent leurs clés inconnues (le schéma les accepte dans une
// entrée de mod, vérifié avec `enabled`, que le serveur ignore).

/** Entrée lisible de `game.mods`, objet d'origine gardé pour la réécrire. */
export interface StoredMod {
  entry: ArmaReforgerModEntry;
  raw: JsonObject;
}

export function toEntry(raw: JsonObject): ArmaReforgerModEntry | null {
  const modId = typeof raw.modId === "string" ? raw.modId.toUpperCase() : "";
  if (!isArmaReforgerModId(modId)) return null;
  const entry: ArmaReforgerModEntry = {
    modId,
    name: typeof raw.name === "string" ? raw.name : "",
  };
  if (typeof raw.version === "string" && raw.version !== "") {
    entry.version = raw.version;
  }
  return entry;
}

/**
 * `game.mods` du fichier. Une entrée illisible (ID mal formé) est gardée à
 * part pour être réécrite telle quelle : le serveur la signalera.
 */
export function readModEntries(serverPath: string): {
  mods: StoredMod[];
  unreadable: unknown[];
} {
  const data = readConfigJson(serverPath)?.data ?? defaultConfigJson();
  return parseEntries(asJsonObject(data.game).mods);
}

/** Mods désactivés, gardés par Nexum sous leur forme de config.json. */
export const disabledEntries = (disabledMods: unknown): StoredMod[] =>
  parseEntries(disabledMods).mods;

function parseEntries(rawMods: unknown): {
  mods: StoredMod[];
  unreadable: unknown[];
} {
  const mods: StoredMod[] = [];
  const unreadable: unknown[] = [];
  for (const value of Array.isArray(rawMods) ? rawMods : []) {
    const raw = asJsonObject(value);
    const entry = toEntry(raw);
    if (entry) mods.push({ entry, raw });
    else unreadable.push(value);
  }
  return { mods, unreadable };
}

/** Objet écrit pour une entrée : clés d'origine gardées, version retirée si
 * elle n'est plus épinglée, pas de nom vide. */
export function toRaw(entry: ArmaReforgerModEntry, raw: JsonObject = {}) {
  const next: JsonObject = { ...raw, modId: entry.modId };
  if (entry.name) next.name = entry.name;
  if (entry.version) next.version = entry.version;
  else delete next.version;
  return next;
}

/** Réécrit `game.mods` (le reste du fichier patché, `.backup` avant). */
export function writeModEntries(
  serverPath: string,
  mods: JsonObject[],
  unreadable: unknown[],
): void {
  const file = readConfigJson(serverPath);
  const data: JsonObject = { ...(file?.data ?? defaultConfigJson()) };
  data.game = { ...asJsonObject(data.game), mods: [...mods, ...unreadable] };
  writeJsonConfig(configJsonPath(serverPath), file, data, NEW_FORMAT);
}
