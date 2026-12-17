import type { AppErrorCode } from "../../shared/types";
import { backupBeforeWrite } from "./ini";
import { readIniText, writeIniText, type IniFormat } from "./iniText";
import { AppError } from "./appError";

export type JsonObject = Record<string, unknown>;

/** Fichier de config JSON d'un jeu, lu avec son format pour le réécrire pareil. */
export interface JsonConfigFile {
  data: JsonObject;
  format: IniFormat;
  indent: string;
}

/** Format d'un fichier créé par Nexum (il n'existait pas encore). */
export interface NewJsonFormat {
  format: IniFormat;
  indent: string;
}

export const asJsonObject = (value: unknown): JsonObject =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonObject)
    : {};

/** Indentation du fichier (celle de la 1re ligne indentée), `fallback` sinon. */
function detectIndent(text: string, fallback: string): string {
  return text.match(/^[ \t]+(?=\S)/m)?.[0] ?? fallback;
}

/**
 * Contenu du fichier, ou null s'il n'existe pas. Un JSON illisible (ou qui
 * n'est pas un objet) lève `invalidCode`, avec l'erreur du parseur en détail.
 */
export function readJsonConfig(
  path: string,
  invalidCode: AppErrorCode,
  newFormat: NewJsonFormat,
): JsonConfigFile | null {
  const file = readIniText(path);
  if (!file) return null;
  try {
    const data = JSON.parse(file.text) as unknown;
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("not an object");
    }
    return {
      data: data as JsonObject,
      format: file,
      indent: detectIndent(file.text, newFormat.indent),
    };
  } catch (error) {
    throw new AppError(invalidCode, { detail: (error as Error).message });
  }
}

/**
 * Réécrit le fichier à partir de l'objet lu puis modifié : les clés que
 * Nexum ne gère pas (ajoutées à chaque mise à jour du jeu) restent en place,
 * dans le même ordre. Encodage, fins de ligne et indentation gardés ;
 * sauvegarde `.backup` avant.
 */
export function writeJsonConfig(
  path: string,
  file: JsonConfigFile | null,
  data: JsonObject,
  newFormat: NewJsonFormat,
): void {
  backupBeforeWrite(path);
  const indent = file?.indent ?? newFormat.indent;
  const format = file?.format ?? newFormat.format;
  const text = JSON.stringify(data, null, indent) + "\n";
  writeIniText(path, text, format);
}
