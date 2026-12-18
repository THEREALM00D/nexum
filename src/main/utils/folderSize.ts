import { join } from "path";
import { readdir, stat } from "fs/promises";

/** Taille d'un dossier (octets), 0 s'il est illisible. */
export async function folderSize(path: string): Promise<number> {
  try {
    const entries = await readdir(path, { withFileTypes: true });
    let total = 0;
    for (const entry of entries) {
      const child = join(path, entry.name);
      if (entry.isDirectory()) total += await folderSize(child);
      else if (entry.isFile()) total += (await stat(child)).size;
    }
    return total;
  } catch {
    return 0;
  }
}
