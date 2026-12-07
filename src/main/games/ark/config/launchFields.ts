import type {
  ArkLaunchConfig,
  ArkSettingChange,
  LaunchArguments,
} from "../../../../shared/types";
import {
  EMPTY_LAUNCH_ARGUMENTS,
  sanitizeLaunchArguments,
} from "../../../../shared/launchArguments";
import { launchArgumentsToJson } from "../../../../shared/launchArgumentsConvert";
import {
  ARK_DEFAULT_MAP,
  ARK_LAUNCH_FIELDS,
  ARK_LAUNCH_FIELD_DEFAULTS,
  essentialFieldId,
  essentialFieldOf,
  type ArkEssentialField,
} from "../../../../shared/arkSettings/essentials";
import { AppError } from "../../../utils/appError";
import type { GameUserSettingsKey } from "../gameUserSettingsIni";
import { validateArkLaunch } from "../launchConfig";

type LaunchPatch = Partial<Omit<ArkLaunchConfig, "mods" | "launchOptions">>;
type IniPairs = Partial<Record<GameUserSettingsKey, string>>;

const isTrue = (value: string) => value.toLowerCase() === "true";

/**
 * Champs de l'onglet Essentiels hors catalogue, sous `nexum:<champ>`.
 * Valeur par défaut : absente, comme un réglage non écrit (champ vide avec
 * le défaut en indication, pas de ↺).
 */
export function essentialFieldValues(
  launch: ArkLaunchConfig,
  ini: Record<GameUserSettingsKey, string>,
): Record<string, string> {
  const values: Partial<Record<ArkEssentialField, string>> = {};
  for (const field of ARK_LAUNCH_FIELDS)
    if (launch[field] !== ARK_LAUNCH_FIELD_DEFAULTS[field])
      values[field] = String(launch[field]);
  if (launch.map !== ARK_DEFAULT_MAP) values.map = launch.map;
  if (!launch.battlEye) values.battlEye = "False";
  if (!launch.useServerApi) values.useServerApi = "False";
  if (launch.saveDirectory) values.saveDirectory = launch.saveDirectory;
  const launchArguments = launchArgumentsToJson(launch.launchArguments);
  if (launchArguments) values.launchArguments = launchArguments;
  for (const key of [
    "SessionName",
    "ServerPassword",
    "ServerAdminPassword",
  ] as const)
    if (ini[key]) values[key] = ini[key];
  if (isTrue(ini.ServerPVE)) values.ServerPVE = "True";
  // Vide = activé au prochain démarrage (prepareArkStart).
  if (ini.RCONEnabled && !isTrue(ini.RCONEnabled)) values.RCONEnabled = "False";
  return Object.fromEntries(
    Object.entries(values).map(([field, value]) => [
      essentialFieldId(field as ArkEssentialField),
      value,
    ]),
  );
}

const invalid = (key: string, value: unknown) =>
  new AppError("ARK_SETTING_INVALID", { key, value: String(value) });

function toBool(field: string, value: string): boolean {
  const lower = value.trim().toLowerCase();
  if (lower !== "true" && lower !== "false") throw invalid(field, value);
  return lower === "true";
}

/** Lignes perso de la carte des arguments, envoyées en JSON (brouillon commun). */
function parseArkArguments(value: string): LaunchArguments {
  try {
    return sanitizeLaunchArguments("ark", JSON.parse(value));
  } catch {
    throw invalid("launchArguments", value);
  }
}

// Une ligne de l'INI ou de la ligne de commande : pas de retour à la ligne.
const oneLine = (value: string) => value.replace(/[\r\n]/g, "");

/**
 * Sépare les champs de l'onglet Essentiels des réglages du catalogue et les
 * valide avec toute la config (carte, dossier du monde, ports distincts,
 * bornes) **avant** d'écrire quoi que ce soit : `null` = valeur par défaut.
 * `ini` : clés de GameUserSettings.ini, écrites avec les autres réglages du
 * fichier (une seule écriture, un `.backup` juste).
 */
export function splitEssentialChanges(
  changes: ArkSettingChange[],
  current: ArkLaunchConfig,
): { patch: LaunchPatch; ini: IniPairs; rest: ArkSettingChange[] } {
  const patch: LaunchPatch = {};
  const ini: IniPairs = {};
  const rest: ArkSettingChange[] = [];
  for (const change of changes) {
    const field =
      typeof change?.id === "string" ? essentialFieldOf(change.id) : null;
    if (!field) {
      rest.push(change);
      continue;
    }
    if (change.value !== null && typeof change.value !== "string")
      throw invalid(field, change.value);
    const value = change.value;
    switch (field) {
      case "maxPlayers":
      case "port":
      case "queryPort":
      case "rconPort": {
        const number =
          value === null ? ARK_LAUNCH_FIELD_DEFAULTS[field] : Number(value);
        if (!Number.isInteger(number)) throw invalid(field, value);
        patch[field] = number;
        break;
      }
      case "map":
        patch.map = value === null ? ARK_DEFAULT_MAP : value.trim();
        break;
      case "saveDirectory":
        patch.saveDirectory = value === null ? "" : value.trim();
        break;
      case "launchArguments":
        patch.launchArguments =
          value === null ? EMPTY_LAUNCH_ARGUMENTS : parseArkArguments(value);
        break;
      case "battlEye":
      case "useServerApi":
        patch[field] = value === null ? true : toBool(field, value);
        break;
      case "ServerPVE":
      case "RCONEnabled": {
        const fallback = field === "RCONEnabled";
        ini[field] = (value === null ? fallback : toBool(field, value))
          ? "True"
          : "False";
        break;
      }
      default:
        ini[field] = value === null ? "" : oneLine(value);
    }
  }
  if (Object.keys(patch).length > 0) {
    const error = validateArkLaunch({ ...current, ...patch });
    if (error) throw new Error(error);
  }
  // Le port RCON est aussi lu dans l'INI (readRconSettings).
  if (patch.rconPort !== undefined) ini.RCONPort = String(patch.rconPort);
  return { patch, ini, rest };
}
