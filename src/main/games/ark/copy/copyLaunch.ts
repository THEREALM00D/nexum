import type {
  ArkCopyModsMode,
  ArkLaunchConfig,
  ArkMod,
} from "../../../../shared/types";
import { splitArgsMods } from "../mods/argsMods";
import { mergeLineMods } from "../mods/modIds";

// Options du cluster (ClusterSection) : une case à part.
const CLUSTER_KEYS = [
  "clusterid",
  "ClusterDirOverride",
  "NoTransferFromFiltering",
];

/** Mods de la source, ceux restés dans ses arguments perso compris. */
export function sourceMods({ mods, customArgs }: ArkLaunchConfig): ArkMod[] {
  const { ids, passiveIds } = splitArgsMods(customArgs);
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
  parts: { launchOptions: boolean; cluster: boolean },
): Record<string, string> {
  const fromSource = (key: string) =>
    CLUSTER_KEYS.includes(key) ? parts.cluster : parts.launchOptions;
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
