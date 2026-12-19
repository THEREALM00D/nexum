import type {
  ArmaReforgerModSettings,
  ArmaReforgerModSettingsFile,
} from "../../../shared/types";
import { readIniText } from "../../utils/iniText";
import {
  asJsonObject,
  writeJsonConfig,
  type JsonObject,
} from "../../utils/jsonConfigFile";
import { NEW_FORMAT, configJsonPath, readConfigJson } from "./configJson";
import { defaultConfigJson } from "./defaults";

// Réglages des mods (ACE, WCS…) = `game.gameProperties.missionHeader` de
// config.json, lu par le serveur au démarrage. Le schéma du jeu n'en vérifie
// pas le contenu : une clé inconnue ou d'un mauvais type est ignorée sans
// rien écrire dans le log (vérifié).

export function readMissionHeader(
  serverPath: string,
): ArmaReforgerModSettingsFile {
  const game = asJsonObject(readConfigJson(serverPath)?.data.game);
  return {
    settings: asJsonObject(asJsonObject(game.gameProperties).missionHeader),
    fileText: readIniText(configJsonPath(serverPath))?.text ?? "",
  };
}

/** Remplace `missionHeader` (retiré s'il est vide), le reste du fichier gardé. */
export function writeMissionHeader(
  serverPath: string,
  settings: ArmaReforgerModSettings,
): void {
  const file = readConfigJson(serverPath);
  const data: JsonObject = { ...(file?.data ?? defaultConfigJson()) };
  const game = asJsonObject(data.game);
  const gameProperties = { ...asJsonObject(game.gameProperties) };
  if (Object.keys(settings).length > 0) gameProperties.missionHeader = settings;
  else delete gameProperties.missionHeader;
  data.game = { ...game, gameProperties };
  writeJsonConfig(configJsonPath(serverPath), file, data, NEW_FORMAT);
}
