import type {
  ArkCopyModsMode,
  ArkLaunchConfig,
  ArkMod,
} from "../../../../shared/types";
import { splitArgsMods } from "../mods/argsMods";
import { enabledCustomTokens } from "../../../../shared/launchArguments";
import { isModId, mergeLineMods } from "../mods/modIds";

// Options du cluster (ClusterSection) : une case à part.
const CLUSTER_KEYS = [
  "clusterid",
  "ClusterDirOverride",
  "NoTransferFromFiltering",
];

// Mod de conversion totale : suit la case Mods. Une option copiée sans lui
// le retirerait de la cible, dont le monde perdrait tout ce qu'il a ajouté.
const CONVERSION_KEY = "TotalConversionMod";

/** Mods de la source, ceux restés dans ses arguments perso compris. */
export function sourceMods({
  mods,
  launchArguments,
}: ArkLaunchConfig): ArkMod[] {
  const { ids, passiveIds } = splitArgsMods(
    enabledCustomTokens(launchArguments),
  );
  return mergeLineMods(mods, ids, passiveIds);
}

/** Ajouter : les manquants à la fin, rien d'autre ne change chez la cible. */
export function copiedMods(
  source: ArkMod[],
  target: ArkMod[],
  mode: ArkCopyModsMode,
): ArkMod[] {
  if (mode === "replace") return source;
  const listed = new Set(target.map((mod) => mod.id));
  return [...target, ...source.filter((mod) => !listed.has(mod.id))];
}

/** Options de la cible, dont celles choisies viennent de la source. */
export function copiedOptions(
  source: Record<string, string>,
  target: Record<string, string>,
  parts: {
    launchOptions: boolean;
    cluster: boolean;
    mods: ArkCopyModsMode | null;
  },
): Record<string, string> {
  const fromSource = (key: string) => {
    if (key === CONVERSION_KEY)
      return parts.mods === "replace" || (parts.mods === "add" && !target[key]);
    return CLUSTER_KEYS.includes(key) ? parts.cluster : parts.launchOptions;
  };
  return Object.fromEntries([
    ...Object.entries(target).filter(([key]) => !fromSource(key)),
    ...Object.entries(source).filter(([key]) => fromSource(key)),
  ]);
}

/** Noms des options qui changent (tels qu'écrits sur la ligne de commande). */
export function changedOptions(
  before: ArkLaunchConfig,
  after: ArkLaunchConfig,
): string[] {
  const keys = new Set([
    ...Object.keys(before.launchOptions),
    ...Object.keys(after.launchOptions),
  ]);
  return [
    ...[...keys].filter(
      (key) => before.launchOptions[key] !== after.launchOptions[key],
    ),
    ...(before.maxPlayers === after.maxPlayers ? [] : ["WinLiveMaxPlayers"]),
    ...(before.battlEye === after.battlEye ? [] : ["NoBattlEye"]),
  ];
}

/** Mod de conversion totale que la cible perd, null sinon. */
export function lostConversionMod(
  before: ArkLaunchConfig,
  after: ArkLaunchConfig,
): ArkMod | null {
  const value = before.launchOptions[CONVERSION_KEY];
  const id = Number(value);
  const kept =
    !isModId(id) ||
    after.launchOptions[CONVERSION_KEY] === value ||
    after.mods.some((mod) => mod.id === id);
  return kept ? null : { id, enabled: true };
}

/**
 * Mods ajoutés alors que la cible reste cross-plateforme et que la source
 * ne l'est pas : un mod PC seulement l'empêcherait de démarrer (vérifié).
 */
export function platformDiffers(
  source: ArkLaunchConfig,
  after: ArkLaunchConfig,
): boolean {
  const platformOf = ({ launchOptions }: ArkLaunchConfig) =>
    launchOptions.ServerPlatform ?? "ALL";
  return (
    platformOf(source) !== "ALL" && platformOf(source) !== platformOf(after)
  );
}
