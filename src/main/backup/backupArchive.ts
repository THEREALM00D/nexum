import { closeSync, openSync, readSync, statSync } from "fs";
import type { ExtraSaveFolderKey } from "../../shared/types";

// Format d'une sauvegarde : le monde à la racine du ZIP (comme avant les
// dossiers supplémentaires), chaque dossier supplémentaire sous
// `nexum-extra/<key>/`, et dans le commentaire du ZIP la liste des dossiers
// couverts. Le commentaire distingue « dossier absent au moment de la
// sauvegarde » (retiré à la restauration) de « sauvegarde faite avant sa
// prise en charge » (laissé tel quel), et se lit sans décompresser.

export const EXTRA_FOLDERS_DIR = "nexum-extra";

const COMMENT_PREFIX = "nexum-backup ";

// Signature de l'EOCD (End of Central Directory) : "PK\x05\x06"
const EOCD_SIGNATURE = Buffer.from([0x50, 0x4b, 0x05, 0x06]);
const EOCD_SIZE = 22;
// L'EOCD peut être suivi d'un commentaire jusqu'à 65535 octets
const MAX_TAIL = EOCD_SIZE + 0xffff;

export function backupComment(extraFolders: ExtraSaveFolderKey[]): string {
  return COMMENT_PREFIX + JSON.stringify({ extraFolders });
}

/** Fin du ZIP à partir de son EOCD, null si le fichier n'en a pas. */
function readEocd(filePath: string): Buffer | null {
  try {
    const { size } = statSync(filePath);
    if (size < EOCD_SIZE) return null;
    const tailSize = Math.min(size, MAX_TAIL);
    const tail = Buffer.alloc(tailSize);
    const descriptor = openSync(filePath, "r");
    try {
      readSync(descriptor, tail, 0, tailSize, size - tailSize);
    } finally {
      closeSync(descriptor);
    }
    const start = tail.lastIndexOf(EOCD_SIGNATURE);
    return start === -1 ? null : tail.subarray(start);
  } catch {
    return null;
  }
}

/** ZIP complet : une création interrompue n'a pas d'EOCD. */
export const isValidZip = (filePath: string): boolean =>
  readEocd(filePath) !== null;

/**
 * Dossiers supplémentaires couverts par la sauvegarde, null pour une
 * sauvegarde sans commentaire de Nexum (faite avant leur prise en charge).
 * Les clés inconnues restent : l'appelant ne garde que celles du jeu.
 */
export function readBackupExtraFolders(filePath: string): string[] | null {
  const eocd = readEocd(filePath);
  if (!eocd || eocd.length < EOCD_SIZE) return null;
  const length = eocd.readUInt16LE(20);
  const comment = eocd
    .subarray(EOCD_SIZE, EOCD_SIZE + length)
    .toString("utf-8");
  if (!comment.startsWith(COMMENT_PREFIX)) return null;
  try {
    const parsed = JSON.parse(comment.slice(COMMENT_PREFIX.length));
    const folders: unknown = parsed?.extraFolders;
    if (!Array.isArray(folders)) return null;
    return folders.filter((key): key is string => typeof key === "string");
  } catch {
    return null;
  }
}
