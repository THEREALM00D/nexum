import extractZip from "extract-zip";
import { AppError } from "./appError";

// Bits « type de fichier » du mode Unix rangé dans les attributs externes
// d'une entrée ZIP (même calcul qu'extract-zip).
const FILE_TYPE_MASK = 0o170000;
const SYMLINK_TYPE = 0o120000;

/**
 * Seule façon d'extraire un ZIP dans Nexum. extract-zip refuse les chemins
 * en `..`, mais crée les liens symboliques de l'archive puis écrit les
 * entrées suivantes à travers eux : un ZIP piégé (mod, profil, archive de
 * serveur, sauvegarde) écrirait alors hors de `dir`. Aucun ZIP légitime n'en
 * contient : l'archive est refusée entière plutôt que le lien ignoré (un mod
 * extrait à moitié serait pire). `onEntry` est appelé avant l'écriture de
 * chaque entrée, dans le `try` qui annule l'extraction et rejette avec cette
 * erreur ; les entrées déjà écrites restent dans `dir`, que tous les appelants
 * suppriment en cas d'échec.
 */
export function extractZipSafely(zipPath: string, dir: string): Promise<void> {
  return extractZip(zipPath, {
    dir,
    onEntry: (entry) => {
      const mode = (entry.externalFileAttributes >>> 16) & FILE_TYPE_MASK;
      if (mode === SYMLINK_TYPE)
        throw new AppError("ZIP_SYMLINK_REFUSED", { name: entry.fileName });
    },
  });
}
