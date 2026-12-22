import { basename, dirname, join } from "path";
import { cpSync, existsSync, mkdirSync, renameSync, rmSync } from "fs";
import { extractZipSafely } from "../utils/zipExtract";
import type { ExtraSaveFolder } from "../games/saveData";
import { AppError } from "../utils/appError";
import {
  EXTRA_FOLDERS_DIR,
  isValidZip,
  readBackupExtraFolders,
} from "./backupArchive";

/** Un dossier à remplacer : son contenu prêt à côté de lui, ou rien (à retirer). */
interface Swap {
  target: string;
  staged: string | null;
  /** Ancien contenu mis de côté (`.previous`). */
  setAside?: boolean;
  /** Contenu de la sauvegarde mis en place. */
  placed?: boolean;
}

const previousOf = (target: string) => `${target}.previous`;
const stagingOf = (target: string) => `${target}.restore.tmp`;

const remove = (path: string) => rmSync(path, { recursive: true, force: true });

/**
 * Dossiers supplémentaires du jeu que la sauvegarde couvre (clés lues dans
 * son commentaire, cibles toujours celles du jeu). null pour une sauvegarde
 * faite avant leur prise en charge : ils ne sont pas touchés.
 */
export function restoredExtraFolders(
  backupPath: string,
  extraFolders: ExtraSaveFolder[],
): ExtraSaveFolder[] | null {
  const covered = readBackupExtraFolders(backupPath);
  if (covered === null) return null;
  return extraFolders.filter((folder) => covered.includes(folder.key));
}

/** Remet tout comme avant : ce qui a été mis en place repart, l'ancien revient. */
function rollback(swaps: Swap[]): void {
  for (const swap of [...swaps].reverse()) {
    try {
      if (swap.placed) remove(swap.target);
      if (swap.setAside) renameSync(previousOf(swap.target), swap.target);
    } catch {
      // L'ancien contenu reste dans `.previous`, récupérable à la main
    }
  }
}

/**
 * Chaque dossier : l'ancien mis de côté, le nouveau à sa place. Un échec
 * (fichier ouvert par un autre programme) remet tous les dossiers comme
 * avant : jamais un monde restauré avec les données de mods d'aujourd'hui.
 */
function swapAll(swaps: Swap[]): void {
  try {
    for (const swap of swaps) {
      remove(previousOf(swap.target));
      if (existsSync(swap.target)) {
        renameSync(swap.target, previousOf(swap.target));
        swap.setAside = true;
      }
      if (swap.staged) {
        renameSync(swap.staged, swap.target);
        swap.placed = true;
      }
    }
  } catch (error) {
    rollback(swaps);
    throw error;
  }
  for (const swap of swaps) remove(previousOf(swap.target));
}

/**
 * Restaure le monde et les dossiers supplémentaires couverts par la
 * sauvegarde. Tout est préparé à côté de chaque cible avant de toucher à quoi
 * que ce soit (un dossier supplémentaire peut être sur un autre disque que le
 * monde : copie, pas renommage), puis remplacé d'un bloc. Un dossier couvert
 * mais absent du ZIP n'existait pas à la sauvegarde : il est retiré.
 */
export async function restoreBackup(
  backupPath: string,
  world: string,
  extraFolders: ExtraSaveFolder[],
): Promise<void> {
  if (!existsSync(backupPath)) {
    throw new AppError("BACKUP_FILE_NOT_FOUND", { path: backupPath });
  }
  if (!isValidZip(backupPath)) {
    throw new AppError("BACKUP_CORRUPTED", { name: basename(backupPath) });
  }
  const covered = restoredExtraFolders(backupPath, extraFolders);
  const restored = covered ?? [];

  const worldStaging = stagingOf(world);
  const swaps: Swap[] = [{ target: world, staged: worldStaging }];
  // Une préparation interrompue (crash) a pu laisser ces dossiers
  const cleanStagings = () =>
    [worldStaging, ...restored.map((folder) => stagingOf(folder.path))].forEach(
      remove,
    );
  cleanStagings();
  try {
    mkdirSync(worldStaging, { recursive: true });
    // Chemins hors du dossier et liens symboliques refusés (voir zipExtract)
    await extractZipSafely(backupPath, worldStaging);
    const extracted = join(worldStaging, EXTRA_FOLDERS_DIR);
    for (const folder of restored) {
      const source = join(extracted, folder.key);
      if (!existsSync(source)) {
        swaps.push({ target: folder.path, staged: null });
        continue;
      }
      const staged = stagingOf(folder.path);
      mkdirSync(dirname(staged), { recursive: true });
      cpSync(source, staged, { recursive: true });
      swaps.push({ target: folder.path, staged });
    }
    // Sauvegarde de Nexum : `nexum-extra/` n'appartient pas au monde
    if (covered !== null) remove(extracted);
  } catch (error) {
    // Rien n'a été remplacé : les dossiers actuels sont intacts
    cleanStagings();
    throw error;
  }

  try {
    swapAll(swaps);
  } finally {
    cleanStagings();
  }
}
