import { AppError } from "../../utils/appError";
import { backupBeforeWrite } from "../../utils/ini";
import { readIniText, writeIniText } from "../../utils/iniText";
import { hasJsonType } from "./optionalSettings";
import type { JsonObject } from "../../utils/jsonConfigFile";
import { NEW_FORMAT, configJsonPath } from "./configJson";
import { configJsonError } from "./configCheck";
import { defaultConfigJson } from "./defaults";

/**
 * Texte de config.json, même si le JSON est cassé (c'est là qu'on le
 * répare). Fichier absent : celui que Nexum écrirait, pas encore écrit.
 */
export const readRawConfig = (serverPath: string): string =>
  readIniText(configJsonPath(serverPath))?.text ??
  JSON.stringify(defaultConfigJson(), null, NEW_FORMAT.indent) + "\n";

// L'éditeur rend le texte avec une seule sorte de fins de ligne.
const withoutCarriageReturns = (text: string) => text.replace(/\r\n/g, "\n");

/** Contenu à écrire, ou une erreur codée s'il n'est pas valide. */
function parseConfig(text: string): JsonObject {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new AppError("ARMA_REFORGER_CONFIG_INVALID", {
      detail: (error as Error).message,
    });
  }
  if (!hasJsonType(data, "object"))
    throw new AppError("ARMA_REFORGER_CONFIG_INVALID", {
      detail: "not an object",
    });
  return data as JsonObject;
}

/**
 * Écrit le texte tel quel (pas de `JSON.stringify` : mise en page gardée,
 * `1.0` ne devient pas `1`), avec l'encodage et les fins de ligne du fichier.
 * `openedText` : texte lu à l'ouverture, pour ne pas écraser un changement
 * fait entre-temps (page Mods, console RCON, autre éditeur).
 */
export function writeRawConfig(
  serverPath: string,
  text: string,
  openedText: string,
): void {
  const path = configJsonPath(serverPath);
  if (
    withoutCarriageReturns(readRawConfig(serverPath)) !==
    withoutCarriageReturns(openedText)
  )
    throw new AppError("ARMA_REFORGER_CONFIG_CHANGED");
  const error = configJsonError(parseConfig(text));
  if (error) throw new Error(error);
  const format = readIniText(path) ?? NEW_FORMAT.format;
  backupBeforeWrite(path);
  writeIniText(path, text, format);
}
