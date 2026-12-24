import { existsSync } from "fs";
import { join } from "path";
import type { ArmaReforgerSettings } from "../../../shared/types";
import {
  asJsonObject,
  readJsonConfig,
  writeJsonConfig,
  type JsonConfigFile,
  type JsonObject,
  type NewJsonFormat,
} from "../../utils/jsonConfigFile";
import { DEFAULT_SETTINGS, defaultConfigJson } from "./defaults";
import { readOptionalSettings, withOptionalSettings } from "./optionalSettings";

export { DEFAULT_SETTINGS };

/** Fichier passé au serveur par `-config`, à côté de l'exe. */
export const CONFIG_JSON = "config.json";

type FileSettings = ArmaReforgerSettings;

// Fichier créé par Nexum : UTF-8 sans BOM, CRLF (Windows), 2 espaces.
export const NEW_FORMAT: NewJsonFormat = {
  format: { encoding: "utf8", eol: "\r\n" },
  indent: "  ",
};

export const configJsonPath = (serverPath: string) =>
  join(serverPath, CONFIG_JSON);

/**
 * Contenu de config.json, ou null s'il n'existe pas encore. Un JSON
 * illisible lève ARMA_REFORGER_CONFIG_INVALID.
 */
export function readConfigJson(serverPath: string): JsonConfigFile | null {
  return readJsonConfig(
    configJsonPath(serverPath),
    "ARMA_REFORGER_CONFIG_INVALID",
    NEW_FORMAT,
  );
}

/** Écrit le fichier par défaut s'il n'existe pas (le serveur ne le crée pas). */
export function ensureConfigJson(serverPath: string): void {
  if (existsSync(configJsonPath(serverPath))) return;
  writeJsonConfig(
    configJsonPath(serverPath),
    null,
    defaultConfigJson(),
    NEW_FORMAT,
  );
}

const pick = <T>(value: unknown, fallback: T): T =>
  value === undefined || typeof value !== typeof fallback
    ? fallback
    : (value as T);

/** Clés éditées par la page Config (défauts pour celles qui manquent). */
export function readSettings(serverPath: string): FileSettings {
  return settingsFromJson(
    readConfigJson(serverPath)?.data ?? defaultConfigJson(),
  );
}

export function settingsFromJson(data: JsonObject): FileSettings {
  const game = asJsonObject(data.game);
  const properties = asJsonObject(game.gameProperties);
  const a2s = asJsonObject(data.a2s);
  const defaults = DEFAULT_SETTINGS;
  return {
    ...defaults,
    ...readOptionalSettings(data),
    name: pick(game.name, defaults.name),
    password: pick(game.password, defaults.password),
    passwordAdmin: pick(game.passwordAdmin, defaults.passwordAdmin),
    admins: Array.isArray(game.admins) ? game.admins.map(String) : [],
    scenarioId: pick(game.scenarioId, defaults.scenarioId),
    maxPlayers: pick(game.maxPlayers, defaults.maxPlayers),
    visible: pick(game.visible, defaults.visible),
    crossPlatform: pick(game.crossPlatform, defaults.crossPlatform),
    bindPort: pick(data.bindPort, defaults.bindPort),
    publicAddress: pick(data.publicAddress, defaults.publicAddress),
    publicPort: pick(data.publicPort, defaults.publicPort),
    a2sPort: pick(a2s.port, defaults.a2sPort),
    serverMaxViewDistance: pick(
      properties.serverMaxViewDistance,
      defaults.serverMaxViewDistance,
    ),
    networkViewDistance: pick(
      properties.networkViewDistance,
      defaults.networkViewDistance,
    ),
    disableThirdPerson: pick(
      properties.disableThirdPerson,
      defaults.disableThirdPerson,
    ),
    battlEye: pick(properties.battlEye, defaults.battlEye),
    VONCanTransmitCrossFaction: pick(
      properties.VONCanTransmitCrossFaction,
      defaults.VONCanTransmitCrossFaction,
    ),
  };
}

/**
 * Patche l'objet lu (ou le fichier par défaut) : les objets imbriqués sont
 * complétés, jamais remplacés, pour garder `game.mods`, `rcon`,
 * `operating`… et toute clé ajoutée par une mise à jour du jeu.
 */
export function writeSettings(serverPath: string, settings: FileSettings) {
  const file = readConfigJson(serverPath);
  const data: JsonObject = { ...(file?.data ?? defaultConfigJson()) };
  data.bindPort = settings.bindPort;
  data.publicAddress = settings.publicAddress;
  data.publicPort = settings.publicPort;
  data.a2s = { ...asJsonObject(data.a2s), port: settings.a2sPort };
  const game = asJsonObject(data.game);
  data.game = {
    ...game,
    name: settings.name,
    password: settings.password,
    passwordAdmin: settings.passwordAdmin,
    admins: settings.admins,
    scenarioId: settings.scenarioId,
    maxPlayers: settings.maxPlayers,
    visible: settings.visible,
    crossPlatform: settings.crossPlatform,
    gameProperties: {
      ...asJsonObject(game.gameProperties),
      serverMaxViewDistance: settings.serverMaxViewDistance,
      networkViewDistance: settings.networkViewDistance,
      disableThirdPerson: settings.disableThirdPerson,
      battlEye: settings.battlEye,
      VONCanTransmitCrossFaction: settings.VONCanTransmitCrossFaction,
    },
  };
  writeJsonConfig(
    configJsonPath(serverPath),
    file,
    withOptionalSettings(data, settings),
    NEW_FORMAT,
  );
}
