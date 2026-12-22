import { join, basename, dirname } from "path";
import { existsSync, readdirSync, statSync, unlinkSync } from "fs";
import type { BackupEntry } from "../../shared/types";
import type { ExtraSaveFolder } from "../games/saveData";
import { AppError } from "../utils/appError";
import { readBackupLocks, type BackupLocks } from "./backupLocks";
import {
  BEFORE_UPDATE_SUFFIX,
  createBackupZip,
  type BackupSources,
} from "./createBackupZip";
import { restoreBackup } from "./restoreBackup";

/**
 * Pour la liste seulement : un `backups.json` illisible n'empêche pas
 * d'afficher les sauvegardes (affichées sans verrou). La rotation et la
 * suppression relisent les verrous et refusent dans ce cas.
 */
function locksForDisplay(backupDir: string): BackupLocks {
  try {
    return readBackupLocks(backupDir);
  } catch {
    return {};
  }
}

export class BackupManager {
  list(backupDir: string): BackupEntry[] {
    if (!existsSync(backupDir)) return [];
    const locks = locksForDisplay(backupDir);
    return readdirSync(backupDir)
      .filter((name) => name.endsWith(".zip") && !name.endsWith(".tmp.zip"))
      .map((name) => {
        const fullPath = join(backupDir, name);
        const stats = statSync(fullPath);
        return {
          name,
          path: fullPath,
          size: stats.size,
          createdAt: stats.mtimeMs,
          beforeUpdate: name.endsWith(BEFORE_UPDATE_SUFFIX),
          locked: name in locks,
          note: locks[name]?.note ?? "",
        };
      })
      .sort((first, second) => second.createdAt - first.createdAt);
  }

  /** Point d'entrée : `backupServer` (`serverBackup.ts`), jamais directement. */
  create(
    sources: BackupSources,
    backupDir: string,
    beforeUpdate = false,
  ): Promise<BackupEntry> {
    return createBackupZip(sources, backupDir, beforeUpdate);
  }

  /** Monde et dossiers supplémentaires (voir `restoreBackup`). */
  restore(
    backupPath: string,
    world: string,
    extraFolders: ExtraSaveFolder[],
  ): Promise<void> {
    return restoreBackup(backupPath, world, extraFolders);
  }

  /** Refuse une sauvegarde verrouillée : il faut d'abord la déverrouiller. */
  delete(backupPath: string): void {
    const name = basename(backupPath);
    if (name in readBackupLocks(dirname(backupPath))) {
      throw new AppError("BACKUP_LOCKED", { name });
    }
    if (existsSync(backupPath)) unlinkSync(backupPath);
  }

  /**
   * Garde les `keep` plus récentes, en comptant séparément les sauvegardes
   * d'avant mise à jour et les autres (manuelles, automatiques). Les
   * verrouillées ne comptent pas et ne sont jamais supprimées. Verrous
   * illisibles → `BACKUP_LOCKS_UNREADABLE` avant toute suppression.
   */
  rotate(backupDir: string, keep: number): void {
    if (keep <= 0 || !existsSync(backupDir)) return;
    const locks = readBackupLocks(backupDir);
    const list = this.list(backupDir).filter((entry) => !(entry.name in locks));
    for (const beforeUpdate of [false, true]) {
      list
        .filter((entry) => entry.beforeUpdate === beforeUpdate)
        .slice(keep)
        .forEach((entry) => this.delete(entry.path));
    }
  }

  getDefaultBackupDir(userDataPath: string): string {
    return join(userDataPath, "backups");
  }
}
