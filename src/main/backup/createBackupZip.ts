import { join } from "path";
import {
  createWriteStream,
  existsSync,
  mkdirSync,
  readdirSync,
  renameSync,
  statSync,
  unlinkSync,
} from "fs";
import type { BackupEntry } from "../../shared/types";
import type { ExtraSaveFolder } from "../games/saveData";
import { AppError } from "../utils/appError";
import { hasSaveFiles } from "./saveFiles";
import { EXTRA_FOLDERS_DIR, backupComment } from "./backupArchive";

// Suffixe des sauvegardes faites avant une mise à jour du jeu ou des mods :
// reconnues dans la liste et comptées à part par la rotation, pour qu'une
// série de sauvegardes automatiques ne fasse pas disparaître la seule copie
// du monde d'avant le patch.
export const BEFORE_UPDATE_SUFFIX = "-before-update.zip";

/** Ce qu'une sauvegarde contient. */
export interface BackupSources {
  /** Dossier des mondes, à la racine du ZIP. */
  world: string;
  /** Fichiers du dossier des mondes à garder (nom relatif), tout par défaut. */
  keep?: (entryName: string) => boolean;
  /** Tous ceux du jeu, même absents : la restauration les remet en état. */
  extraFolders: ExtraSaveFolder[];
}

/** Supprime les .tmp.zip orphelins laissés par un crash précédent. */
function removeOrphanTemps(backupDir: string): void {
  try {
    readdirSync(backupDir)
      .filter((name) => name.endsWith(".tmp.zip"))
      .forEach((name) => unlinkSync(join(backupDir, name)));
  } catch {
    console.warn(
      `Impossible de nettoyer les fichiers temporaires dans ${backupDir}`,
    );
  }
}

function backupFileName(beforeUpdate: boolean): string {
  const stamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "-")
    .replace("T", "_")
    .slice(0, 19);
  return beforeUpdate
    ? `backup-${stamp}${BEFORE_UPDATE_SUFFIX}`
    : `backup-${stamp}.zip`;
}

export async function createBackupZip(
  sources: BackupSources,
  backupDir: string,
  beforeUpdate: boolean,
): Promise<BackupEntry> {
  // archiver est en ESM pur depuis la v8 (plus de build CommonJS) — notre
  // process main est en CJS, donc un `require()`/import statique planterait
  // (ERR_REQUIRE_ESM). L'import dynamique fonctionne dans les deux sens.
  const { ZipArchive } = await import("archiver");
  // Dossier absent ou vide (aucun monde encore) : pas de ZIP vide
  if (!hasSaveFiles(sources.world)) {
    throw new AppError("BACKUP_SOURCE_NOT_FOUND", { path: sources.world });
  }
  if (!existsSync(backupDir)) mkdirSync(backupDir, { recursive: true });
  removeOrphanTemps(backupDir);

  const filename = backupFileName(beforeUpdate);
  const outputPath = join(backupDir, filename);
  // Écrit dans un .tmp.zip puis rename à la fin pour rendre la création atomique :
  // un crash pendant le zip laisse un .tmp.zip (ignoré par list()) mais jamais
  // un .zip corrompu visible dans la liste.
  const tempPath = join(backupDir, `${filename}.tmp.zip`);
  const cleanup = () => {
    try {
      if (existsSync(tempPath)) unlinkSync(tempPath);
    } catch {
      // ignore
    }
  };

  const archive = new ZipArchive({
    zlib: { level: 9 },
    comment: backupComment(sources.extraFolders.map((folder) => folder.key)),
  });
  try {
    await new Promise<void>((resolve, reject) => {
      // Watchdog : si ni finish ni error ne sont émis après 10 min, on abandonne
      const watchdog = setTimeout(
        () => reject(new AppError("BACKUP_TIMEOUT")),
        10 * 60 * 1000,
      );
      const finish = (error?: Error) => {
        clearTimeout(watchdog);
        if (error) reject(error);
        else resolve();
      };
      const output = createWriteStream(tempPath);
      // "finish" est plus fiable que "close" sur Windows
      output.on("finish", () => finish());
      output.on("error", finish);
      archive.on("error", finish);
      archive.pipe(output);
      const { keep } = sources;
      archive.directory(
        sources.world,
        false,
        keep ? (entry) => (keep(entry.name) ? entry : false) : undefined,
      );
      for (const folder of sources.extraFolders) {
        if (existsSync(folder.path))
          archive.directory(folder.path, `${EXTRA_FOLDERS_DIR}/${folder.key}`);
      }
      archive.finalize();
    });
    renameSync(tempPath, outputPath);
  } catch (error) {
    archive.abort();
    cleanup();
    throw error;
  }

  const stats = statSync(outputPath);
  return {
    name: filename,
    path: outputPath,
    size: stats.size,
    createdAt: stats.mtimeMs,
    beforeUpdate,
    locked: false,
    note: "",
  };
}
