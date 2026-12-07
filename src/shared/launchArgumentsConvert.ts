import type { GameType, LaunchArguments } from "./types";
import {
  EMPTY_LAUNCH_ARGUMENTS,
  isValidOptionValue,
  KNOWN_LAUNCH_ARGS,
} from "./launchArguments";

// Conversions des arguments de lancement : ancien texte libre (migration,
// import d'une ligne ARK) et JSON des brouillons à champs texte.

/**
 * Ancien texte libre → une ligne par argument : un mot qui ne commence ni par
 * `-`, `+` ni `?` est la valeur de l'argument qui le précède (`-port 2456`).
 */
export function splitCustomArgsText(text: string): string[] {
  const rows: string[] = [];
  for (const token of text.trim().split(/\s+/).filter(Boolean)) {
    if (rows.length > 0 && !/^[-+?]/.test(token))
      rows[rows.length - 1] += ` ${token}`;
    else rows.push(token);
  }
  return rows;
}

/** Argument connu écrit en ligne perso (ancien texte libre), sinon null. */
function knownFromRow(
  gameType: GameType,
  row: string,
): { id: string; value: string } | null {
  for (const known of KNOWN_LAUNCH_ARGS[gameType]) {
    if (known.flags && row === known.flags.join(" "))
      return { id: known.id, value: "" };
    if (!known.option) continue;
    const prefix = `${known.option.name}${known.option.separator}`;
    if (!row.startsWith(prefix)) continue;
    const value = row.slice(prefix.length);
    if (isValidOptionValue(known.option, value)) return { id: known.id, value };
  }
  return null;
}

/**
 * Ancien texte libre (`customArgs`) → lignes perso activées ; un argument du
 * catalogue écrit tel quel devient l'argument connu coché.
 */
export function launchArgumentsFromText(
  gameType: GameType,
  text: string,
): LaunchArguments {
  const result: LaunchArguments = { known: {}, custom: [] };
  for (const row of splitCustomArgsText(text)) {
    const known = knownFromRow(gameType, row);
    if (known && !(known.id in result.known))
      result.known[known.id] = known.value;
    else result.custom.push({ value: row, enabled: true });
  }
  return result;
}

/**
 * Brouillons à champs texte (onglet Essentiels d'ARK, `ConfigPage`) : la
 * carte y est un seul champ, en JSON. "" = aucun argument, comme un réglage
 * non écrit.
 */
export function launchArgumentsToJson(
  launchArguments: LaunchArguments,
): string {
  const isEmpty =
    Object.keys(launchArguments.known).length === 0 &&
    launchArguments.custom.length === 0;
  return isEmpty
    ? ""
    : JSON.stringify({
        known: launchArguments.known,
        custom: launchArguments.custom.map(({ value, enabled }) => ({
          value,
          enabled,
        })),
      });
}

/**
 * Lecture d'un brouillon : la forme est vérifiée, mais une valeur invalide
 * (ligne vide, nombre mal tapé) est gardée pour être signalée sur son champ.
 */
export function launchArgumentsFromJson(text: string): LaunchArguments {
  if (!text) return EMPTY_LAUNCH_ARGUMENTS;
  try {
    const raw = JSON.parse(text) as Partial<LaunchArguments>;
    const known = Object.fromEntries(
      Object.entries(raw.known ?? {}).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string",
      ),
    );
    const custom = (Array.isArray(raw.custom) ? raw.custom : [])
      .filter((row) => typeof row?.value === "string")
      .map((row) => ({ value: row.value, enabled: row.enabled !== false }));
    return { known, custom };
  } catch {
    return EMPTY_LAUNCH_ARGUMENTS;
  }
}
