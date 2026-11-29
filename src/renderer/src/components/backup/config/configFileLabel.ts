import type { TFunction } from "i18next";

// Clés de fichiers des copies de config (`src/main/games/transferFiles.ts`) :
// les listes de Valheim et le dossier des réglages de mods n'ont pas un nom
// parlant. Les fichiers .ini / .json gardent leur nom, celui du jeu.
const LIST_FILES: Record<string, string> = {
  "adminlist.txt": "configBackup.files.adminlist",
  "bannedlist.txt": "configBackup.files.bannedlist",
  "permittedlist.txt": "configBackup.files.permittedlist",
};
const MOD_CONFIG_PREFIX = "BepInEx-config/";

/** Nom affiché d'un fichier d'une copie de config. */
export function configFileLabel(t: TFunction, file: string): string {
  const listKey = LIST_FILES[file];
  if (listKey) return t(listKey);
  // `configBackup:files` renvoie le dossier lui-même (`BepInEx-config/`).
  if (file === MOD_CONFIG_PREFIX) return t("configBackup.files.modsFolder");
  if (file.startsWith(MOD_CONFIG_PREFIX))
    return t("configBackup.files.modConfig", {
      file: file.slice(MOD_CONFIG_PREFIX.length),
    });
  return file;
}
