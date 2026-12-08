import { join } from "path";
import { existsSync, readFileSync, renameSync, writeFileSync } from "fs";
import { MAX_BACKUP_NOTE_LENGTH } from "../../shared/backupNote";
import { AppError } from "../utils/appError";

/**
 * Sauvegardes verrouillées d'un dossier, dans `backups.json` à côté des ZIP :
 * le verrou suit le dossier (même personnalisé ou déplacé à la main).
 * Seules les verrouillées y sont : `{ "<nom du zip>": { note } }`.
 */
const LOCKS_FILE = "backups.json";

export type BackupLocks = Record<string, { note: string }>;

/**
 * Verrous du dossier ; `{}` seulement si le fichier n'existe pas.
 * ⚠️ Fichier illisible (JSON cassé à la main, tenu par un antivirus ou
 * OneDrive) → `BACKUP_LOCKS_UNREADABLE`, jamais `{}` : la rotation
 * supprimerait les sauvegardes verrouillées et la prochaine écriture
 * effacerait les autres verrous.
 */
export function readBackupLocks(backupDir: string): BackupLocks {
  const path = join(backupDir, LOCKS_FILE);
  if (!existsSync(path)) return {};
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path, "utf-8"));
  } catch {
    throw new AppError("BACKUP_LOCKS_UNREADABLE", { path });
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new AppError("BACKUP_LOCKS_UNREADABLE", { path });
  }
  const locks: BackupLocks = {};
  for (const [name, value] of Object.entries(raw)) {
    if (!name.endsWith(".zip") || !value || typeof value !== "object") continue;
    const note = (value as { note?: unknown }).note;
    locks[name] = { note: typeof note === "string" ? note : "" };
  }
  return locks;
}

/**
 * Verrouille (avec une note) ou déverrouille `name`. Les entrées dont le ZIP
 * n'existe plus (supprimé hors de Nexum) sont retirées au passage.
 */
export function setBackupLock(
  backupDir: string,
  name: string,
  locked: boolean,
  note: string,
): void {
  const locks = readBackupLocks(backupDir);
  if (locked) {
    locks[name] = {
      note: note.replace(/\s+/g, " ").trim().slice(0, MAX_BACKUP_NOTE_LENGTH),
    };
  } else {
    delete locks[name];
  }
  for (const lockedName of Object.keys(locks)) {
    if (!existsSync(join(backupDir, lockedName))) delete locks[lockedName];
  }
  const path = join(backupDir, LOCKS_FILE);
  const tempPath = `${path}.tmp`;
  writeFileSync(tempPath, JSON.stringify(locks, null, 2), "utf-8");
  renameSync(tempPath, path);
}
