import { existsSync, readdirSync, statSync } from "fs";
import { join } from "path";

/** Date de modification (ms) du fichier le plus récent du dossier, ou null. */
function newestMtimeIn(folder: string): number | null {
  if (!existsSync(folder)) return null;
  let newest: number | null = null;
  const walk = (current: string): void => {
    let names: string[];
    try {
      names = readdirSync(current);
    } catch {
      return;
    }
    for (const name of names) {
      const full = join(current, name);
      try {
        const stats = statSync(full);
        if (stats.isDirectory()) walk(full);
        else if (newest === null || stats.mtimeMs > newest)
          newest = stats.mtimeMs;
      } catch {
        // Fichier supprimé entre la lecture du dossier et stat : le jeu
        // écrit, la prochaine sonde le verra.
      }
    }
  };
  walk(folder);
  return newest;
}

/** Fichier le plus récent de tous ces dossiers (monde et données écrites avec lui). */
export function newestMtime(folders: string[]): number | null {
  return folders.reduce<number | null>((newest, folder) => {
    const inFolder = newestMtimeIn(folder);
    return inFolder !== null && (newest === null || inFolder > newest)
      ? inFolder
      : newest;
  }, null);
}

/**
 * Vrai si le dossier contient au moins un fichier (sous-dossiers compris).
 * Un dossier du monde vide (créé par « Ouvrir le dossier du monde » avant le
 * 1er démarrage) n'est pas un monde : rien à sauvegarder.
 */
export function hasSaveFiles(dir: string): boolean {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return false;
  }
  return names.some((name) => {
    const full = join(dir, name);
    try {
      return statSync(full).isDirectory() ? hasSaveFiles(full) : true;
    } catch {
      return false;
    }
  });
}

export interface StableSave {
  /** Dernière écriture du jeu (ms), null si le dossier est vide. */
  newest: number | null;
  /** false : le jeu écrivait encore au bout de `maxMs`. */
  stable: boolean;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Attend que le jeu ait fini d'écrire sa sauvegarde : aucun fichier des
 * dossiers modifié depuis `quietMs`. Évite de zipper un fichier à moitié
 * écrit (autosauvegarde du jeu ou sauvegarde qu'on vient de demander).
 *
 * `changedAfter` : après une sauvegarde demandée au jeu, on attend en plus
 * qu'un fichier ait été écrit depuis cette date (le jeu peut répondre avant
 * d'avoir commencé à écrire).
 */
export async function waitForStableSave(
  folders: string[],
  {
    quietMs = 5000,
    maxMs = 30000,
    pollMs = 1000,
    changedAfter,
  }: {
    quietMs?: number;
    maxMs?: number;
    pollMs?: number;
    changedAfter?: number;
  } = {},
): Promise<StableSave> {
  const deadline = Date.now() + maxMs;
  for (;;) {
    const newest = newestMtime(folders);
    const written =
      changedAfter === undefined || (newest !== null && newest >= changedAfter);
    if (newest === null || (written && Date.now() - newest >= quietMs)) {
      return { newest, stable: true };
    }
    if (Date.now() >= deadline) return { newest, stable: false };
    await sleep(pollMs);
  }
}
