import { jsonLanguage } from "@codemirror/lang-json";
import type { ArmaReforgerModSettings } from "@shared/types";

export type ModSettingsError = {
  /** `noHeader` : config.json collé en entier, sans bloc `missionHeader`. */
  error: "syntax" | "duplicate" | "noHeader";
  /** Ligne à corriger, null si inconnue. */
  line: number | null;
  /** Clé écrite deux fois dans le même objet (`duplicate`). */
  key?: string;
};
export type ParsedModSettings =
  { settings: ArmaReforgerModSettings } | ModSettingsError;

const isObject = (value: unknown): value is ArmaReforgerModSettings =>
  !!value && typeof value === "object" && !Array.isArray(value);

const lineAt = (text: string, position: number) =>
  text.slice(0, position).split("\n").length;

/**
 * Première erreur vue par l'analyseur de l'éditeur. `JSON.parse` ne donne pas
 * toujours de position, et garde sans rien dire la dernière valeur d'une clé
 * en double : deux modèles d'ACE collés à la suite (chacun avec son
 * `m_ACE_Settings`) perdaient le premier.
 */
function findError(text: string, kind: "syntax" | "duplicate") {
  let found: ModSettingsError | null = null;
  jsonLanguage.parser.parse(text).iterate({
    enter: (nodeRef) => {
      if (found) return false;
      if (kind === "syntax") {
        if (nodeRef.type.isError)
          found = { error: "syntax", line: lineAt(text, nodeRef.from) };
        return undefined;
      }
      if (nodeRef.name !== "Object") return undefined;
      const keys = new Set<string>();
      for (const property of nodeRef.node.getChildren("Property")) {
        const name = property.getChild("PropertyName");
        if (!name) continue;
        const key = JSON.parse(text.slice(name.from, name.to)) as string;
        if (keys.has(key)) {
          found = { error: "duplicate", line: lineAt(text, name.from), key };
          return false;
        }
        keys.add(key);
      }
      return undefined;
    },
  });
  return found as ModSettingsError | null;
}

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

/**
 * Contenu de `missionHeader` à partir d'un texte saisi ou copié de la doc
 * d'un mod : l'objet seul, `"missionHeader": { … }` avec ou sans accolades
 * autour, une suite de clés sans accolades, ou un config.json entier.
 */
export function parseModSettings(text: string): ParsedModSettings {
  if (!text.trim()) return { settings: {} };
  // Virgule finale d'un extrait copié au milieu d'un fichier. Les accolades
  // sont ajoutées sans saut de ligne : les numéros de ligne restent justes.
  const extract = text.replace(/,\s*$/, "");
  const source = extract.trimStart().startsWith("{") ? extract : `{${extract}}`;
  let parsed: ArmaReforgerModSettings;
  try {
    parsed = JSON.parse(source) as ArmaReforgerModSettings;
  } catch {
    return findError(source, "syntax") ?? { error: "syntax", line: null };
  }
  const duplicate = findError(source, "duplicate");
  if (duplicate) return duplicate;

  const gameProperties = isObject(parsed.game)
    ? parsed.game.gameProperties
    : parsed.gameProperties;
  if (isObject(parsed.game) || isObject(gameProperties)) {
    const header = isObject(gameProperties) && gameProperties.missionHeader;
    return isObject(header)
      ? { settings: header }
      : { error: "noHeader", line: null };
  }
  // `missionHeader` collé dans l'éditeur à côté d'autres réglages : remonté
  // d'un niveau, sans perdre les autres.
  const { missionHeader, ...others } = parsed;
  return {
    settings: isObject(missionHeader)
      ? mergeModSettings(others, missionHeader)
      : parsed,
  };
}

/** Texte affiché dans l'éditeur ; vide sans réglage (texte d'aide affiché). */
export const formatModSettings = (settings: ArmaReforgerModSettings) =>
  Object.keys(settings).length > 0 ? JSON.stringify(settings, null, 2) : "";
