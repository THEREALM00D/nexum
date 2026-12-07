import type { ArkLaunchConfig } from "../types";
import type { ArkSettingDef, ArkSettingType } from "./types";

/**
 * Champs de l'onglet Essentiels hors catalogue : config de lancement de
 * Nexum (`arkConfig`) et clés de GameUserSettings.ini que Nexum gère lui-même
 * (nom, mots de passe, PvE, RCON). Ils passent par le même brouillon que les
 * réglages du catalogue (`ark:settings:read` / `write`), sous l'identifiant
 * `nexum:<champ>` : un seul Enregistrer, aucune copie.
 */
export const ARK_LAUNCH_FIELDS = [
  "maxPlayers",
  "port",
  "queryPort",
  "rconPort",
] as const satisfies readonly (keyof ArkLaunchConfig)[];
export type ArkLaunchField = (typeof ARK_LAUNCH_FIELDS)[number];

export const ARK_LAUNCH_TEXT_FIELDS = [
  "map",
  "battlEye",
  "useServerApi",
  "saveDirectory",
  "launchArguments",
] as const satisfies readonly (keyof ArkLaunchConfig)[];
export type ArkLaunchTextField = (typeof ARK_LAUNCH_TEXT_FIELDS)[number];

export const ARK_INI_FIELDS = [
  "SessionName",
  "ServerPassword",
  "ServerAdminPassword",
  "ServerPVE",
  "RCONEnabled",
] as const;
export type ArkIniField = (typeof ARK_INI_FIELDS)[number];

export type ArkEssentialField =
  ArkLaunchField | ArkLaunchTextField | ArkIniField;
const ESSENTIAL_FIELDS: readonly ArkEssentialField[] = [
  ...ARK_LAUNCH_FIELDS,
  ...ARK_LAUNCH_TEXT_FIELDS,
  ...ARK_INI_FIELDS,
];

const FIELD_PREFIX = "nexum:";
export const essentialFieldId = (field: ArkEssentialField) =>
  `${FIELD_PREFIX}${field}`;

/** Champ d'un identifiant, ou null pour un réglage du catalogue. */
export function essentialFieldOf(id: string): ArkEssentialField | null {
  if (!id.startsWith(FIELD_PREFIX)) return null;
  const field = id.slice(FIELD_PREFIX.length);
  return (ESSENTIAL_FIELDS as readonly string[]).includes(field)
    ? (field as ArkEssentialField)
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
export const ARK_DEFAULT_MAP = "TheIsland_WP";

interface FieldShape {
  type: ArkSettingType;
  default: string;
  /** Où le champ finit : ligne de commande ou GameUserSettings.ini. */
  file: "cli" | "gus";
}

const numeric = (field: ArkLaunchField): FieldShape => ({
  type: "int",
  default: String(ARK_LAUNCH_FIELD_DEFAULTS[field]),
  file: "cli",
});
const text = (file: "cli" | "gus", defaultValue = ""): FieldShape => ({
  type: "string",
  default: defaultValue,
  file,
});
const bool = (file: "cli" | "gus", defaultValue: string): FieldShape => ({
  type: "bool",
  default: defaultValue,
  file,
});

const FIELD_SHAPES: Record<ArkEssentialField, FieldShape> = {
  maxPlayers: numeric("maxPlayers"),
  port: numeric("port"),
  queryPort: numeric("queryPort"),
  rconPort: numeric("rconPort"),
  map: text("cli", ARK_DEFAULT_MAP),
  battlEye: bool("cli", "True"),
  useServerApi: bool("cli", "True"),
  saveDirectory: text("cli"),
  // Lignes perso en JSON (`components/launchArguments`), "" = aucune.
  launchArguments: text("cli"),
  SessionName: text("gus"),
  ServerPassword: text("gus"),
  ServerAdminPassword: text("gus"),
  ServerPVE: bool("gus", "False"),
  // Clé absente = activé au prochain démarrage (prepareArkStart).
  RCONEnabled: bool("gus", "True"),
};

/** Forme d'un champ pour la ligne commune (`SettingRow`). */
export function essentialFieldDef(field: ArkEssentialField): ArkSettingDef {
  const shape = FIELD_SHAPES[field];
  const limits = (ARK_LAUNCH_FIELDS as readonly string[]).includes(field)
    ? ARK_LAUNCH_FIELD_LIMITS[field as ArkLaunchField]
    : {};
  return {
    key: field,
    file: shape.file,
    section: "",
    type: shape.type,
    default: shape.default,
    group: "launch",
    ...limits,
  };
}

const cli = (key: string) => `cli::${key}`;

/** Options de lancement du catalogue utilisées par l'onglet Essentiels. */
export const ESSENTIAL_IDS = {
  map: essentialFieldId("map"),
  serverPlatform: cli("ServerPlatform"),
  forceRespawnDinos: cli("ForceRespawnDinos"),
  clusterId: cli("clusterid"),
  clusterDir: cli("ClusterDirOverride"),
  noTransferFromFiltering: cli("NoTransferFromFiltering"),
};
