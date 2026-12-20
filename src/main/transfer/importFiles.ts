import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
} from "fs";
import { dirname, join } from "path";
import type { ServerArchiveImportResult } from "../../shared/types";
import { backupBeforeWrite } from "../utils/ini";
import { AppError } from "../utils/appError";
import type { ExtraSaveFolder } from "../games/saveData";
import { transferFolderFiles } from "../games/transferFolder";
import { WORLD_DIR, WORLD_EXTRA_DIR } from "./serverArchive";

// Écritures de l'import d'un serveur (`serverArchiveImport.ts`).

const entries = (folder: string): string[] =>
  existsSync(folder) ? readdirSync(folder) : [];

/** Fichier ou dossier copié, avec `.backup` de tout fichier déjà présent. */
export function copyWithBackup(source: string, destination: string): void {
  if (statSync(source).isDirectory()) {
    mkdirSync(destination, { recursive: true });
    for (const name of readdirSync(source))
      copyWithBackup(join(source, name), join(destination, name));
    return;
  }
  backupBeforeWrite(destination);
  copyFileSync(source, destination);
}

/** Erreur fs (droits, lecteur absent, disque plein) → code traduit avec le chemin. */
export function writeFailed(error: unknown): AppError {
  if (error instanceof AppError) return error;
  const fsError = error as NodeJS.ErrnoException;
  return new AppError("TRANSFER_WRITE_FAILED", {
    path: fsError?.path ?? "",
    detail: fsError?.code ?? String(error),
  });
}

/**
 * Fichiers du ZIP pour chaque dossier supplémentaire du jeu : cible
 * recalculée depuis sa clé, filtre de l'export appliqué (un ZIP modifié
 * n'écrit rien d'autre). Une clé inconnue sous `world-extra/` est ignorée.
 * Dossier emporté en entier (sans filtre) : remplacé en entier, comme à la
 * restauration, sinon deux bases d'un mod se mélangeraient (personnages ou
 * véhicules en double).
 */
function extraFolderFiles(extractDir: string, extraFolders: ExtraSaveFolder[]) {
  return extraFolders.map((folder) => {
    const source = join(extractDir, WORLD_EXTRA_DIR, folder.key);
    const target = { path: folder.path, accepts: folder.exportAccepts };
    const files = transferFolderFiles(target, source);
    const whole = !folder.exportAccepts;
    const conflict =
      files.length > 0 &&
      (whole
        ? transferFolderFiles(target).length > 0
        : files.some((path) => existsSync(join(folder.path, path))));
    return { target: folder.path, source, files, whole, conflict };
  });
}

/** Vrai si le monde ou un dossier supplémentaire du ZIP remplacerait un fichier présent. */
export function worldConflict(
  extractDir: string,
  savePath: string,
  extraFolders: ExtraSaveFolder[],
): boolean {
  const worldFileExists = entries(join(extractDir, WORLD_DIR)).some((name) =>
    existsSync(join(savePath, name)),
  );
  return (
    worldFileExists ||
    extraFolderFiles(extractDir, extraFolders).some(({ conflict }) => conflict)
  );
}

/**
 * Monde du ZIP vers `savePath` et dossiers supplémentaires vers leur cible,
 * ensemble : rien si un fichier est déjà là sans `replaceWorld` (un monde
 * sans ses données de mods, ou l'inverse, serait incohérent).
 */
export function copyWorld(
  extractDir: string,
  savePath: string,
  extraFolders: ExtraSaveFolder[],
  replaceWorld: boolean,
): ServerArchiveImportResult["world"] {
  const worldEntries = entries(join(extractDir, WORLD_DIR));
  const extras = extraFolderFiles(extractDir, extraFolders);
  if (worldEntries.length === 0 && extras.every(({ files }) => !files.length))
    return "none";
  if (!replaceWorld && worldConflict(extractDir, savePath, extraFolders))
    return "skipped";
  if (worldEntries.length > 0) mkdirSync(savePath, { recursive: true });
  for (const name of worldEntries)
    cpSync(join(extractDir, WORLD_DIR, name), join(savePath, name), {
      recursive: true,
      force: true,
    });
  for (const { target, source, files, whole } of extras) {
    if (whole && files.length > 0)
      rmSync(target, { recursive: true, force: true });
    for (const path of files) {
      mkdirSync(dirname(join(target, path)), { recursive: true });
      copyFileSync(join(source, path), join(target, path));
    }
  }
  return "copied";
}
