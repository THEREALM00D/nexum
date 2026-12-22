import type { TFunction } from "i18next";

// Clés de fichiers des copies de config (`src/main/games/transferFiles.ts`) :
// les listes de Valheim et le dossier des réglages de mods n'ont pas un nom
// parlant. Les fichiers .ini / .json gardent leur nom, celui du jeu.
const LIST_FILES: Record<string, string> = {
  "adminlist.txt": "configBackup.files.adminlist",
  "bannedlist.txt": "configBackup.files.bannedlist",
  "permittedlist.txt": "configBackup.files.permittedlist",
};
// Valheim et Arma Reforger.
const MOD_CONFIG_PREFIXES = ["BepInEx-config/", "mod-files/"];

/** Nom affiché d'un fichier d'une copie de config. */
export function configFileLabel(t: TFunction, file: string): string {
  const listKey = LIST_FILES[file];
  if (listKey) return t(listKey);
  const prefix = MOD_CONFIG_PREFIXES.find((start) => file.startsWith(start));
  if (!prefix) return file;
  // `configBackup:files` renvoie le dossier lui-même (`BepInEx-config/`).
  if (file === prefix) return t("configBackup.files.modsFolder");
  return t("configBackup.files.modConfig", { file: file.slice(prefix.length) });
}
