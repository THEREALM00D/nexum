import { existsSync, readdirSync } from "fs";
import { join } from "path";
import type { TransferFile } from "./transferFiles";

/**
 * Fichier plus gros : absent des copies de config (recopié à chaque fois, alors
 * que BepInEx/config fait quelques Ko) et de la liste des fichiers de mods.
 */
export const MAX_CONFIG_FILE_BYTES = 5 * 1024 * 1024;

/**
 * Fichiers d'un dossier de config (`isDirectory`), par chemin relatif avec
 * « / », sans ce que `accepts` refuse. `folder` : autre emplacement du même
 * dossier (ZIP extrait à l'import). Liens symboliques ignorés.
 */
export function transferFolderFiles(
  target: Pick<TransferFile, "path" | "accepts">,
  folder: string = target.path,
): string[] {
  if (!existsSync(folder)) return [];
  const files: string[] = [];
  const walk = (parent: string) => {
    const entries = readdirSync(join(folder, parent), { withFileTypes: true });
    for (const entry of entries) {
      const path = parent ? `${parent}/${entry.name}` : entry.name;
      const isDirectory = entry.isDirectory();
      if (!isDirectory && !entry.isFile()) continue;
      if (target.accepts && !target.accepts(path, isDirectory)) continue;
      if (isDirectory) walk(path);
      else files.push(path);
    }
  };
  walk("");
  return files;
}
