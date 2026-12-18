import { randomBytes } from "crypto";
import { isIPv4 } from "net";
import {
  asJsonObject,
  writeJsonConfig,
  type JsonObject,
} from "../../utils/jsonConfigFile";
import { AppError } from "../../utils/appError";
import { NEW_FORMAT, configJsonPath, readConfigJson } from "./configJson";
import { defaultConfigJson } from "./defaults";

/** Port RCON par défaut du jeu. */
const DEFAULT_RCON_PORT = 19999;
const LOCAL_ADDRESS = "127.0.0.1";

export interface RconSettings {
  address: string;
  port: number;
  password: string;
}

/**
 * Bloc `rcon` de config.json, ou null s'il n'y en a pas d'utilisable. Le
 * serveur n'écoute que sur `address` : celle d'un bloc écrit à la main peut
 * être une adresse du réseau local.
 */
function settingsFromBlock(data: JsonObject | undefined): RconSettings | null {
  const rcon = asJsonObject(data?.rcon);
  const { address, password } = rcon;
  const port = Number(rcon.port ?? DEFAULT_RCON_PORT);
  if (typeof password !== "string" || !password) return null;
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  const reachable =
    typeof address === "string" && isIPv4(address) && address !== "0.0.0.0";
  return { address: reachable ? address : LOCAL_ADDRESS, port, password };
}

/** Réglages RCON, null si RCON est désactivé ou config.json illisible. */
export function readRcon(serverPath: string): RconSettings | null {
  try {
    return settingsFromBlock(readConfigJson(serverPath)?.data);
  } catch {
    return null;
  }
}

/** Comme `readRcon`, mais un config.json illisible lève son erreur. */
export function isRconEnabled(serverPath: string): boolean {
  return settingsFromBlock(readConfigJson(serverPath)?.data) !== null;
}

/**
 * Ajoute le bloc `rcon` : joignable depuis ce PC seulement, mot de passe
 * aléatoire, droit `monitor` (le serveur n'accepte alors que `#players` et
 * `@logout` : ni arrêt, ni expulsion). Les clés déjà présentes sont gardées.
 * `usedPorts` : ports UDP des serveurs de Nexum.
 */
export function enableRcon(serverPath: string, usedPorts: Set<number>): void {
  const file = readConfigJson(serverPath);
  if (settingsFromBlock(file?.data)) return;
  const data: JsonObject = { ...(file?.data ?? defaultConfigJson()) };
  let port = DEFAULT_RCON_PORT;
  while (usedPorts.has(port)) port += 1;
  data.rcon = {
    address: LOCAL_ADDRESS,
    port,
    password: randomBytes(18).toString("base64url"),
    permission: "monitor",
    ...asJsonObject(data.rcon),
  };
  // Port ou mot de passe inutilisable, écrit à la main : à corriger là.
  if (!settingsFromBlock(data)) {
    throw new AppError("ARMA_REFORGER_RCON_INVALID");
  }
  writeJsonConfig(configJsonPath(serverPath), file, data, NEW_FORMAT);
}
