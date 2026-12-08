import type { LaunchArguments } from "../../../../shared/types";
import { parseModIds } from "./modIds";

// `-mods=1,2,3` et `-passivemods=4,5` écrits à la main dans les arguments
// perso (avant la page Mods, ou copiés d'un script). Sans casse, comme le
// serveur.
const MODS_ARG = /^-(mods|passivemods)=(.*)$/i;

/**
 * Sépare les `-mods=` et `-passivemods=` des arguments perso (un argument par
 * élément, `enabledCustomTokens`) du reste. Les ID
 * invalides sont ignorés : un ID inconnu empêche le serveur de démarrer
 * (vérifié). Un ID déjà dans `-mods=` n'est pas repris en passif.
 */
export function splitArgsMods(tokens: string[]): {
  ids: number[];
  passiveIds: number[];
  rest: string[];
} {
  const ids: number[] = [];
  const passiveIds: number[] = [];
  const rest: string[] = [];
  for (const arg of tokens) {
    const match = arg.match(MODS_ARG);
    if (!match) {
      rest.push(arg);
      continue;
    }
    const target = match[1].toLowerCase() === "mods" ? ids : passiveIds;
    for (const id of parseModIds(match[2]).ids)
      if (!target.includes(id)) target.push(id);
  }
  return {
    ids,
    passiveIds: passiveIds.filter((id) => !ids.includes(id)),
    rest,
  };
}

/**
 * Lignes perso sans leurs `-mods=` / `-passivemods=` (déplacés dans la
 * liste) : seulement les lignes activées, d'où viennent les mods déplacés ;
 * une ligne vidée disparaît, les lignes désactivées restent telles quelles.
 */
export function withoutArgsMods(
  launchArguments: LaunchArguments,
): LaunchArguments {
  const custom = launchArguments.custom.flatMap((row) => {
    if (!row.enabled) return [row];
    const kept = row.value
      .trim()
      .split(/\s+/)
      .filter((token) => !MODS_ARG.test(token));
    return kept.length > 0 ? [{ ...row, value: kept.join(" ") }] : [];
  });
  return { ...launchArguments, custom };
}

/** Tous les arguments perso, lignes désactivées comprises (mods à garder). */
export function allCustomTokens(launchArguments: LaunchArguments): string[] {
  return launchArguments.custom.flatMap((row) =>
    row.value.trim().split(/\s+/).filter(Boolean),
  );
}
