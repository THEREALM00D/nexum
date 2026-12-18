import type { ArmaReforgerLaunchConfig } from "./types";

// ID des mods du Workshop d'Arma Reforger, lu par le main (ajout, lecture de
// config.json) et par la page Mods (bouton Ajouter).
const MOD_ID = /^[0-9A-F]{16}$/;

/** GUID d'un mod : 16 caractères hexadécimaux en majuscules. */
export const isArmaReforgerModId = (value: string): boolean =>
  MOD_ID.test(value);

/**
 * ID d'un mod tapé ou collé : l'ID seul ou un lien du Workshop
 * (`…/workshop/5965550F24A0C152-WhereAmI`). null si rien ne ressemble.
 */
export function parseArmaReforgerModId(input: string): string | null {
  const trimmed = input.trim();
  const fromLink = trimmed.match(
    /\/workshop\/([0-9A-Fa-f]{16})(?![0-9A-Fa-f])/,
  );
  const candidate = (fromLink?.[1] ?? trimmed).toUpperCase();
  return isArmaReforgerModId(candidate) ? candidate : null;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Mods d'un fichier d'import : entrées mal formées écartées. */
export function sanitizeArmaReforgerMods(
  raw: unknown,
): Pick<ArmaReforgerLaunchConfig, "disabledMods" | "modScenarios"> {
  const { disabledMods, modScenarios } = isObject(raw) ? raw : {};
  return {
    disabledMods: (Array.isArray(disabledMods) ? disabledMods : []).filter(
      (mod) =>
        isObject(mod) &&
        typeof mod.modId === "string" &&
        isArmaReforgerModId(mod.modId),
    ),
    modScenarios: Object.fromEntries(
      Object.entries(isObject(modScenarios) ? modScenarios : {})
        .filter(([modId]) => isArmaReforgerModId(modId))
        .map(([modId, scenarios]) => [
          modId,
          (Array.isArray(scenarios) ? scenarios : []).filter(
            (scenario) =>
              isObject(scenario) &&
              typeof scenario.id === "string" &&
              typeof scenario.name === "string",
          ),
        ]),
    ),
  };
}
