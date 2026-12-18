import type { GameType, LaunchArguments } from "./types";

// Arguments de lancement : arguments connus à cocher (catalogue par jeu) et
// lignes perso qu'on peut désactiver sans les supprimer. Partagé par le main
// (ligne de commande, migration) et le renderer (carte, validation).

export interface KnownLaunchArgOption {
  /** Nom envoyé avant la valeur (« -saveinterval »). */
  name: string;
  /** « = » : `-X=valeur` (Palworld) ; « » : `-X valeur`, deux arguments. */
  separator: "=" | " ";
  kind: "integer" | "text";
  /** Valeur proposée quand on coche (défaut du jeu), "" si aucune. */
  defaultValue: string;
}

export interface KnownLaunchArg {
  /** Clé enregistrée et clé des textes (`launchArgs.games.<jeu>.<id>`). */
  id: string;
  /** Drapeau sans valeur : arguments envoyés tels quels. */
  flags?: string[];
  /** Option avec valeur. */
  option?: KnownLaunchArgOption;
}

const option = (
  name: string,
  separator: "=" | " ",
  kind: "integer" | "text",
  defaultValue = "",
): KnownLaunchArgOption => ({ name, separator, kind, defaultValue });

// Seulement des arguments documentés que Nexum ne règle pas déjà ailleurs
// (ports, nom, mot de passe… sont dans la page Config ou l'INI).
export const KNOWN_LAUNCH_ARGS: Record<GameType, KnownLaunchArg[]> = {
  palworld: [
    { id: "publiclobby", flags: ["-publiclobby"] },
    {
      id: "performance",
      flags: [
        "-useperfthreads",
        "-NoAsyncLoadingThread",
        "-UseMultithreadForDS",
      ],
    },
    {
      id: "workerThreads",
      option: option("-NumberOfWorkerThreadsServer", "=", "integer"),
    },
    { id: "gamedataApi", flags: ["-enable-gamedata-api"] },
  ],
  valheim: [
    {
      id: "saveinterval",
      option: option("-saveinterval", " ", "integer", "1800"),
    },
    { id: "backups", option: option("-backups", " ", "integer", "4") },
    {
      id: "backupshort",
      option: option("-backupshort", " ", "integer", "7200"),
    },
    {
      id: "backuplong",
      option: option("-backuplong", " ", "integer", "43200"),
    },
    { id: "instanceid", option: option("-instanceid", " ", "text") },
    { id: "nobuildcost", flags: ["-setkey", "nobuildcost"] },
    { id: "playerevents", flags: ["-setkey", "playerevents"] },
    { id: "passivemobs", flags: ["-setkey", "passivemobs"] },
    { id: "nomap", flags: ["-setkey", "nomap"] },
  ],
  astroneer: [],
  dragonwilds: [],
  enshrouded: [],
  ark: [],
  // `-config` et `-profile` sont toujours passés par Nexum (hors catalogue).
  armareforger: [
    { id: "maxFPS", option: option("-maxFPS", " ", "integer", "60") },
    { id: "logStats", option: option("-logStats", " ", "integer", "60000") },
    {
      id: "freezeCheck",
      option: option("-freezeCheck", " ", "integer", "300"),
    },
    { id: "aiLimit", option: option("-aiLimit", " ", "integer") },
    { id: "aiPartialSim", flags: ["-aiPartialSim"] },
    { id: "disableCrashReporter", flags: ["-disableCrashReporter"] },
  ],
};

export const EMPTY_LAUNCH_ARGUMENTS: LaunchArguments = {
  known: {},
  custom: [],
};

/** Valeur acceptée pour une option : entier positif ou texte sans espace. */
export function isValidOptionValue(
  launchOption: KnownLaunchArgOption,
  value: string,
): boolean {
  if (launchOption.kind === "integer") return /^\d{1,9}$/.test(value);
  return value !== "" && !/\s/.test(value);
}

/** Ligne perso acceptée : non vide une fois les espaces retirés. */
export const isValidCustomArg = (value: string): boolean => value.trim() !== "";

/** Vrai si une valeur cochée ou une ligne perso empêche l'enregistrement. */
export function hasLaunchArgumentErrors(
  gameType: GameType,
  launchArguments: LaunchArguments,
): boolean {
  const knownInvalid = KNOWN_LAUNCH_ARGS[gameType].some(
    (known) =>
      known.option !== undefined &&
      known.id in launchArguments.known &&
      // Même règle que sanitizeLaunchArguments : espaces autour ignorés.
      !isValidOptionValue(known.option, launchArguments.known[known.id].trim()),
  );
  return (
    knownInvalid ||
    launchArguments.custom.some((row) => !isValidCustomArg(row.value))
  );
}

/** Arguments perso activés, découpés aux espaces (comme l'ancien texte libre). */
export function enabledCustomTokens(
  launchArguments: LaunchArguments,
): string[] {
  return launchArguments.custom
    .filter((row) => row.enabled)
    .flatMap((row) => row.value.trim().split(/\s+/))
    .filter(Boolean);
}

/** Arguments envoyés : connus cochés (ordre du catalogue), puis perso activés. */
export function launchArgumentTokens(
  gameType: GameType,
  launchArguments: LaunchArguments,
): string[] {
  const tokens: string[] = [];
  for (const known of KNOWN_LAUNCH_ARGS[gameType]) {
    if (!(known.id in launchArguments.known)) continue;
    if (known.flags) tokens.push(...known.flags);
    if (!known.option) continue;
    const value = launchArguments.known[known.id];
    if (!isValidOptionValue(known.option, value)) continue;
    if (known.option.separator === "=")
      tokens.push(`${known.option.name}=${value}`);
    else tokens.push(known.option.name, value);
  }
  return [...tokens, ...enabledCustomTokens(launchArguments)];
}

/** Valeur lue ou reçue : id inconnus, valeurs invalides et lignes vides retirés. */
export function sanitizeLaunchArguments(
  gameType: GameType,
  raw: unknown,
): LaunchArguments {
  const source = (raw ?? {}) as Partial<Record<keyof LaunchArguments, unknown>>;
  const knownSource = (
    source.known && typeof source.known === "object" ? source.known : {}
  ) as Record<string, unknown>;
  const known: Record<string, string> = {};
  for (const entry of KNOWN_LAUNCH_ARGS[gameType]) {
    const value = knownSource[entry.id];
    if (typeof value !== "string") continue;
    const trimmed = value.trim();
    if (entry.option && !isValidOptionValue(entry.option, trimmed)) continue;
    known[entry.id] = entry.option ? trimmed : "";
  }
  const custom = (Array.isArray(source.custom) ? source.custom : [])
    .filter(
      (row): row is { value: string; enabled?: unknown } =>
        typeof row?.value === "string" && isValidCustomArg(row.value),
    )
    .map((row) => ({
      value: row.value.trim(),
      enabled: row.enabled !== false,
    }));
  return { known, custom };
}
