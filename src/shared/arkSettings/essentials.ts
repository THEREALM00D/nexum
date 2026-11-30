import type { ArkLaunchConfig } from "../types";
import type { ArkSettingDef } from "./types";

/**
 * Champs de la config de lancement de Nexum (`arkConfig`) montrés dans
 * l'onglet Essentiels. Ils passent par le même brouillon que les réglages
 * du catalogue (`ark:settings:read` / `write`), sous un identifiant
 * `nexum:<champ>` : un seul Enregistrer, aucune copie.
 */
export const ARK_LAUNCH_FIELDS = [
  "maxPlayers",
  "port",
  "queryPort",
  "rconPort",
] as const satisfies readonly (keyof ArkLaunchConfig)[];
export type ArkLaunchField = (typeof ARK_LAUNCH_FIELDS)[number];

const LAUNCH_FIELD_PREFIX = "nexum:";
export const launchFieldId = (field: ArkLaunchField) =>
  `${LAUNCH_FIELD_PREFIX}${field}`;

/** Champ de lancement d'un identifiant, ou null pour un réglage du catalogue. */
export function launchFieldOf(id: string): ArkLaunchField | null {
  if (!id.startsWith(LAUNCH_FIELD_PREFIX)) return null;
  const field = id.slice(LAUNCH_FIELD_PREFIX.length);
  return (ARK_LAUNCH_FIELDS as readonly string[]).includes(field)
    ? (field as ArkLaunchField)
    : null;
}

// Valeurs par défaut du serveur (vérifiées) et bornes, lues aussi par le
// main (DEFAULT_ARK_CONFIG, validateArkLaunch). Joueurs max : borne de
// sécurité, pas une limite vérifiée du jeu.
const PORT = { min: 1, max: 65535 };
export const ARK_LAUNCH_FIELD_DEFAULTS: Record<ArkLaunchField, number> = {
  maxPlayers: 70,
  port: 7777,
  queryPort: 27015,
  rconPort: 27020,
};
export const ARK_LAUNCH_FIELD_LIMITS: Record<
  ArkLaunchField,
  { min: number; max: number }
> = {
  maxPlayers: { min: 1, max: 255 },
  port: PORT,
  queryPort: PORT,
  rconPort: PORT,
};

/** Forme d'un réglage pour la ligne commune (`SettingRow`). */
export const launchFieldDef = (field: ArkLaunchField): ArkSettingDef => ({
  key: field,
  file: "cli",
  section: "",
  type: "int",
  default: String(ARK_LAUNCH_FIELD_DEFAULTS[field]),
  group: "launch",
  ...ARK_LAUNCH_FIELD_LIMITS[field],
});

const cli = (key: string) => `cli::${key}`;

/** Options de lancement du catalogue utilisées par l'onglet Essentiels. */
export const ESSENTIAL_IDS = {
  serverPlatform: cli("ServerPlatform"),
  forceRespawnDinos: cli("ForceRespawnDinos"),
  clusterId: cli("clusterid"),
  clusterDir: cli("ClusterDirOverride"),
  noTransferFromFiltering: cli("NoTransferFromFiltering"),
};
