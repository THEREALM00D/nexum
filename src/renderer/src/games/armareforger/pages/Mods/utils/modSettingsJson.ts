import type { ArmaReforgerModSettings } from "@shared/types";
import { findJsonError, type JsonError } from "../../../utils/jsonErrors";

export type ModSettingsError = Omit<JsonError, "error"> & {
  /**
   * `wholeFile` : bloc `game` ou `gameProperties` de config.json dans
   * l'éditeur ; `noHeader` : modèle pris d'un config.json sans `missionHeader`.
   */
  error: JsonError["error"] | "wholeFile" | "noHeader";
};
export type ParsedModSettings =
  { settings: ArmaReforgerModSettings } | ModSettingsError;

const isObject = (value: unknown): value is ArmaReforgerModSettings =>
  !!value && typeof value === "object" && !Array.isArray(value);

/** Fusion en profondeur : pour une même clé, la valeur de `added` l'emporte. */
export function mergeModSettings(
  current: ArmaReforgerModSettings,
  added: ArmaReforgerModSettings,
): ArmaReforgerModSettings {
  const merged = { ...current };
  for (const [key, value] of Object.entries(added)) {
    const previous = merged[key];
    merged[key] =
      isObject(previous) && isObject(value)
        ? mergeModSettings(previous, value)
        : value;
  }
  return merged;
}

/** Clé en double dans config.json : une des valeurs est déjà ignorée. */
export const findFileDuplicate = (fileText: string) =>
  findJsonError(fileText, "duplicate");

/** Objet écrit dans le texte, accolades autour facultatives. */
function parseObject(text: string): ParsedModSettings {
  // Virgule finale d'un extrait copié au milieu d'un fichier. Les accolades
  // sont ajoutées sans saut de ligne : les numéros de ligne restent justes.
  const extract = text.replace(/,\s*$/, "");
  const source = extract.trimStart().startsWith("{") ? extract : `{${extract}}`;
  let parsed: ArmaReforgerModSettings;
  try {
    parsed = JSON.parse(source) as ArmaReforgerModSettings;
  } catch {
    return findJsonError(source, "syntax") ?? { error: "syntax", line: null };
  }
  return findJsonError(source, "duplicate") ?? { settings: parsed };
}

const isWholeFile = (parsed: ArmaReforgerModSettings) =>
  isObject(parsed.game) || isObject(parsed.gameProperties);

/**
 * Contenu de `missionHeader` saisi dans l'éditeur : l'objet, ou
 * `"missionHeader": { … }` avec ou sans accolades autour.
 */
export function parseModSettings(text: string): ParsedModSettings {
  if (!text.trim()) return { settings: {} };
  const result = parseObject(text);
  if ("error" in result) return result;
  const parsed = result.settings;
  // ⚠️ Refusé et pas déballé : les réglages écrits à côté seraient perdus à
  // l'enregistrement. Un modèle (`parseTemplate`) est fusionné, lui.
  if (isWholeFile(parsed)) return { error: "wholeFile", line: null };
  // `missionHeader` collé dans l'éditeur à côté d'autres réglages : remonté
  // d'un niveau, sans perdre les autres.
  const { missionHeader, ...others } = parsed;
  return {
    settings: isObject(missionHeader)
      ? mergeModSettings(others, missionHeader)
      : parsed,
  };
}

/**
 * Modèle copié de la doc d'un mod, à fusionner : comme `parseModSettings`,
 * ou un config.json (entier ou à partir de `game` / `gameProperties`) dont
 * seul `missionHeader` est repris.
 */
export function parseTemplate(text: string): ParsedModSettings {
  const result = parseObject(text);
  if ("error" in result || !isWholeFile(result.settings))
    return parseModSettings(text);
  const { game, gameProperties } = result.settings;
  const properties = isObject(game) ? game.gameProperties : gameProperties;
  const header = isObject(properties) && properties.missionHeader;
  return isObject(header)
    ? { settings: header }
    : { error: "noHeader", line: null };
}

/** Texte affiché dans l'éditeur ; vide sans réglage (texte d'aide affiché). */
export const formatModSettings = (settings: ArmaReforgerModSettings) =>
  Object.keys(settings).length > 0 ? JSON.stringify(settings, null, 2) : "";
