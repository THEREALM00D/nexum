import { statSync } from "fs";
import { join } from "path";
import type { ArmaReforgerModFile } from "../../../../shared/types";
import { AppError } from "../../../utils/appError";
import { backupBeforeWrite } from "../../../utils/ini";
import {
  readIniText,
  writeIniText,
  type IniText,
} from "../../../utils/iniText";
import {
  MAX_CONFIG_FILE_BYTES,
  transferFolderFiles,
} from "../../transferFolder";
import { PROFILE_DIR } from "../serverConfig";

// État que Server Admin Tools réécrit toutes les 30 s : il ferait une copie de
// config par heure, qui chasserait les vraies versions.
const STATE_FILES = ["serveradmintools_stats.json"];

/** `$profile:` des scripts : là où les mods créent leurs fichiers. */
export const modFilesDir = (serverPath: string) =>
  join(serverPath, PROFILE_DIR, "profile");

/**
 * Vrai pour un fichier de réglages de mod (ou un dossier à parcourir), chemin
 * relatif à `modFilesDir` avec « / ». ⚠️ Les noms en « . » sont la partie en
 * cours : `.save` (jeu) et `.db` (base des mods, en JSON elle aussi).
 * `ownerToken.bin` et les CSV de télémétrie sont écartés par l'extension.
 */
export const isModFilePath = (
  relativePath: string,
  isDirectory: boolean,
): boolean => {
  const names = relativePath.toLowerCase().split("/");
  if (names.some((name) => name.startsWith("."))) return false;
  const name = names[names.length - 1];
  return isDirectory || (name.endsWith(".json") && !STATE_FILES.includes(name));
};

/** Erreur du disque (fichier ouvert, droits) → code traduit. */
function fileFailed(error: unknown, path: string): AppError {
  if (error instanceof AppError) return error;
  return new AppError("ARMA_REFORGER_MOD_FILE_FAILED", {
    path,
    detail: (error as NodeJS.ErrnoException)?.code ?? String(error),
  });
}

export function listModFiles(serverPath: string): ArmaReforgerModFile[] {
  const folder = modFilesDir(serverPath);
  try {
    return transferFolderFiles({ path: folder, accepts: isModFilePath })
      .flatMap((path) => {
        const stat = statSync(join(folder, path), { throwIfNoEntry: false });
        return stat && stat.size <= MAX_CONFIG_FILE_BYTES
          ? [{ path, size: stat.size, mtime: stat.mtimeMs }]
          : [];
      })
      .sort((first, second) => first.path.localeCompare(second.path));
  } catch (error) {
    throw fileFailed(error, folder);
  }
}

/**
 * Fichier de la liste, et seulement de la liste : un chemin venu du renderer
 * ne sort jamais du dossier.
 */
function openModFile(
  serverPath: string,
  path: unknown,
): { filePath: string; file: IniText } {
  const listed = listModFiles(serverPath).find((file) => file.path === path);
  if (!listed)
    throw new AppError("ARMA_REFORGER_MOD_FILE_NOT_FOUND", {
      path: String(path),
    });
  const filePath = join(modFilesDir(serverPath), listed.path);
  try {
    const file = readIniText(filePath);
    if (file) return { filePath, file };
  } catch (error) {
    throw fileFailed(error, filePath);
  }
  throw new AppError("ARMA_REFORGER_MOD_FILE_NOT_FOUND", { path: listed.path });
}

export const readModFile = (serverPath: string, path: unknown): string =>
  openModFile(serverPath, path).file.text;

/**
 * Écrit le texte tel quel (pas de `JSON.stringify` : `1.0` deviendrait `1`),
 * avec l'encodage et les fins de ligne du fichier. `openedText` : texte lu à
 * l'ouverture, pour ne pas écraser un changement fait entre-temps.
 */
export function writeModFile(
  serverPath: string,
  path: unknown,
  text: string,
  openedText: string,
): void {
  const { filePath, file } = openModFile(serverPath, path);
  if (file.text !== openedText)
    throw new AppError("ARMA_REFORGER_MOD_FILE_CHANGED");
  try {
    JSON.parse(text);
  } catch (error) {
    throw new AppError("ARMA_REFORGER_MOD_FILE_INVALID", {
      detail: (error as Error).message,
    });
  }
  try {
    backupBeforeWrite(filePath);
    writeIniText(filePath, text, file);
  } catch (error) {
    throw fileFailed(error, filePath);
  }
}
