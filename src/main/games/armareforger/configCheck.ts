import { appError } from "../../utils/appError";
import type { JsonObject } from "../../utils/jsonConfigFile";
import { settingsFromJson } from "./configJson";
import {
  OPTIONAL_SETTINGS,
  hasJsonType,
  valueAt,
  type JsonValueType,
} from "./optionalSettings";
import { validationError } from "./validation";

// Clés toujours écrites par la page Config, et objets qui les contiennent.
const KNOWN_TYPES: [path: string, type: JsonValueType][] = [
  ["game", "object"],
  ["game.gameProperties", "object"],
  ["game.gameProperties.persistence", "object"],
  ["a2s", "object"],
  ["operating", "object"],
  ["operating.joinQueue", "object"],
  ["bindPort", "integer"],
  ["publicAddress", "string"],
  ["publicPort", "integer"],
  ["a2s.port", "integer"],
  ["game.name", "string"],
  ["game.password", "string"],
  ["game.passwordAdmin", "string"],
  ["game.admins", "strings"],
  ["game.scenarioId", "string"],
  ["game.maxPlayers", "integer"],
  ["game.visible", "boolean"],
  ["game.crossPlatform", "boolean"],
  ["game.gameProperties.serverMaxViewDistance", "integer"],
  ["game.gameProperties.networkViewDistance", "integer"],
  ["game.gameProperties.disableThirdPerson", "boolean"],
  ["game.gameProperties.battlEye", "boolean"],
  ["game.gameProperties.VONCanTransmitCrossFaction", "boolean"],
];

/**
 * Clé connue du mauvais type (`"maxPlayers": "64"`) : le serveur refuse le
 * fichier, alors que `readSettings` la remplacerait par son défaut.
 */
function typeError(data: JsonObject): string | null {
  const known = [
    ...KNOWN_TYPES,
    ...OPTIONAL_SETTINGS.map(({ path, type }) => [path.join("."), type]),
  ] as [string, JsonValueType][];
  for (const [key, type] of known) {
    const value = valueAt(data, key.split("."));
    if (value !== undefined && !hasJsonType(value, type)) {
      return appError("ARMA_REFORGER_TYPE_INVALID", {
        key,
        type: type === "strings" ? "array" : type,
      });
    }
  }
  return null;
}

/**
 * Défaut de la page que le schéma refuse une fois écrit : distance d'herbe à
 * 0, liste de plateformes vide. La page retire alors la clé.
 */
function writtenDefaultError(data: JsonObject): string | null {
  for (const { path, range } of OPTIONAL_SETTINGS) {
    const value = valueAt(data, path);
    if (!range || typeof value !== "number") continue;
    if (value < range.min || value > range.max)
      return appError("ARMA_REFORGER_RANGE_INVALID", {
        key: path.join("."),
        ...range,
      });
  }
  const platforms = valueAt(data, ["game", "supportedPlatforms"]);
  return Array.isArray(platforms) && platforms.length === 0
    ? appError("ARMA_REFORGER_PLATFORMS_UNKNOWN")
    : null;
}

/** Bloc `rcon` présent : adresse et mot de passe exigés par le schéma. */
function rconError(data: JsonObject): string | null {
  if (data.rcon === undefined) return null;
  const address = valueAt(data, ["rcon", "address"]);
  const password = valueAt(data, ["rcon", "password"]);
  const valid =
    typeof address === "string" &&
    address !== "" &&
    typeof password === "string" &&
    /^[^ ]{3,}$/.test(password);
  return valid ? null : appError("ARMA_REFORGER_RCON_INCOMPLETE");
}

/** Erreur d'un config.json entier, null si Nexum n'y voit rien d'invalide. */
export const configJsonError = (data: JsonObject): string | null =>
  typeError(data) ??
  writtenDefaultError(data) ??
  rconError(data) ??
  validationError(settingsFromJson(data));
