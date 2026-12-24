import type { ArmaReforgerSettings } from "../../../shared/types";
import { ARMA_REFORGER_LIMITS as LIMITS } from "../../../shared/armaReforgerConfig";
import { asJsonObject, type JsonObject } from "../../utils/jsonConfigFile";
import { DEFAULT_SETTINGS } from "./defaults";

/** Type attendu par le schéma du serveur (`strings` : liste de textes). */
export type JsonValueType =
  "boolean" | "integer" | "number" | "string" | "strings" | "object";

type SettingValue = ArmaReforgerSettings[keyof ArmaReforgerSettings];

interface OptionalSetting {
  key: keyof ArmaReforgerSettings;
  /** Emplacement dans config.json. */
  path: string[];
  type: JsonValueType;
  range?: { min: number; max: number };
  /** Le défaut ne s'écrit pas (refusé par le schéma) : la clé est retirée. */
  removeWhenDefault?: boolean;
  /** Interrupteur de la page, liste dans le fichier : activé = clé présente. */
  switchForList?: boolean;
}

const OPERATING = ["operating"];
const PROPERTIES = ["game", "gameProperties"];
const PERSISTENCE = [...PROPERTIES, "persistence"];

/**
 * Clés facultatives de config.json : absentes d'un fichier, elles valent le
 * défaut du jeu et ne sont écrites que si l'utilisateur les change.
 */
export const OPTIONAL_SETTINGS: OptionalSetting[] = [
  { key: "bindAddress", path: ["bindAddress"], type: "string" },
  { key: "a2sAddress", path: ["a2s", "address"], type: "string" },
  {
    key: "supportedPlatforms",
    path: ["game", "supportedPlatforms"],
    type: "strings",
    removeWhenDefault: true,
  },
  {
    key: "modsRequiredByDefault",
    path: ["game", "modsRequiredByDefault"],
    type: "boolean",
  },
  {
    key: "serverMinGrassDistance",
    path: [...PROPERTIES, "serverMinGrassDistance"],
    type: "number",
    range: LIMITS.serverMinGrassDistance,
    removeWhenDefault: true,
  },
  {
    key: "fastValidation",
    path: [...PROPERTIES, "fastValidation"],
    type: "boolean",
  },
  {
    key: "VONDisableUI",
    path: [...PROPERTIES, "VONDisableUI"],
    type: "boolean",
  },
  {
    key: "VONDisableDirectSpeechUI",
    path: [...PROPERTIES, "VONDisableDirectSpeechUI"],
    type: "boolean",
  },
  {
    key: "autoSaveInterval",
    path: [...PERSISTENCE, "autoSaveInterval"],
    type: "number",
    range: LIMITS.autoSaveInterval,
  },
  {
    key: "hiveId",
    path: [...PERSISTENCE, "hiveId"],
    type: "number",
    range: LIMITS.hiveId,
  },
  // aiLimit et playerSaveTime : aucune borne dans le schéma.
  { key: "aiLimit", path: [...OPERATING, "aiLimit"], type: "integer" },
  { key: "disableAI", path: [...OPERATING, "disableAI"], type: "boolean" },
  {
    key: "playerSaveTime",
    path: [...OPERATING, "playerSaveTime"],
    type: "integer",
  },
  {
    key: "slotReservationTimeout",
    path: [...OPERATING, "slotReservationTimeout"],
    type: "integer",
    range: LIMITS.slotReservationTimeout,
  },
  {
    key: "joinQueueMaxSize",
    path: [...OPERATING, "joinQueue", "maxSize"],
    type: "integer",
    range: LIMITS.joinQueueMaxSize,
  },
  {
    key: "lobbyPlayerSynchronise",
    path: [...OPERATING, "lobbyPlayerSynchronise"],
    type: "boolean",
  },
  {
    key: "disableServerShutdown",
    path: [...OPERATING, "disableServerShutdown"],
    type: "boolean",
  },
  {
    key: "disableCrashReporter",
    path: [...OPERATING, "disableCrashReporter"],
    type: "boolean",
  },
  {
    key: "disableNavmeshStreaming",
    path: [...OPERATING, "disableNavmeshStreaming"],
    type: "strings",
    removeWhenDefault: true,
    switchForList: true,
  },
];

/** Valeur à ce chemin, undefined si une étape manque. */
export const valueAt = (data: JsonObject, path: string[]): unknown =>
  path.reduce<unknown>((value, name) => asJsonObject(value)[name], data);

/** Copie de `data` avec cette valeur (undefined : clé retirée). */
function withValue(
  data: JsonObject,
  [name, ...rest]: string[],
  value: unknown,
): JsonObject {
  const next = { ...data };
  if (rest.length > 0) {
    next[name] = withValue(asJsonObject(data[name]), rest, value);
  } else if (value === undefined) {
    delete next[name];
  } else {
    next[name] = value;
  }
  return next;
}

export function hasJsonType(value: unknown, type: JsonValueType): boolean {
  switch (type) {
    case "integer":
      return Number.isInteger(value);
    case "strings":
      return (
        Array.isArray(value) && value.every((item) => typeof item === "string")
      );
    case "object":
      return !!value && typeof value === "object" && !Array.isArray(value);
    default:
      return typeof value === type;
  }
}

/** Clés facultatives du fichier, défaut du jeu pour celles qui manquent. */
export function readOptionalSettings(
  data: JsonObject,
): Partial<ArmaReforgerSettings> {
  return Object.fromEntries(
    OPTIONAL_SETTINGS.map(({ key, path, type, switchForList }) => {
      const value = valueAt(data, path);
      if (switchForList) return [key, Array.isArray(value)];
      return [key, hasJsonType(value, type) ? value : DEFAULT_SETTINGS[key]];
    }),
  );
}

const sameValue = (first: SettingValue, second: SettingValue) =>
  String(first) === String(second);

/** `data` avec les clés facultatives déjà présentes ou changées. */
export function withOptionalSettings(
  data: JsonObject,
  settings: ArmaReforgerSettings,
): JsonObject {
  return OPTIONAL_SETTINGS.reduce((result, setting) => {
    const { key, path, removeWhenDefault, switchForList } = setting;
    const current = valueAt(result, path);
    if (sameValue(settings[key], DEFAULT_SETTINGS[key])) {
      if (current === undefined) return result;
      return withValue(
        result,
        path,
        removeWhenDefault ? undefined : settings[key],
      );
    }
    // Liste déjà écrite (navmesh choisis à la main) : gardée.
    if (switchForList)
      return Array.isArray(current) ? result : withValue(result, path, []);
    return withValue(result, path, settings[key]);
  }, data);
}
