import { app } from "electron/main";
import { join } from "path";
import type { DevInstance } from "../../shared/types";
import { isQaBuild } from "./qaBuild";
import { sameDir } from "./qaData";
import { LEGACY_USER_DATA_DIRS, USER_DATA_DIR } from "./userDataMigration";

/**
 * Nexum travaille-t-il sur les données de l'app installée ? Compare le dossier
 * ouvert, pas la présence de NEXUM_USER_DATA_DIR : la variable peut désigner le
 * vrai dossier. Tous les noms possibles : l'app installée peut déplacer le sien
 * pendant que le dev tourne.
 */
export function usesInstalledAppData(): boolean {
  const appData = app.getPath("appData");
  const currentDir = app.getPath("userData");
  return [USER_DATA_DIR, ...LEGACY_USER_DATA_DIRS].some((name) =>
    sameDir(join(appData, name), currentDir),
  );
}

/**
 * Puce « Dev » de la barre de titre, null pour l'app installée et un build QA.
 * Demandé au main : dans le renderer, `import.meta.env.DEV` est faux avec
 * electron.exe sur un build compilé.
 */
export function getDevInstance(): DevInstance | null {
  if (app.isPackaged || isQaBuild) return null;
  return {
    dataDir: app.getPath("userData"),
    installedAppData: usesInstalledAppData(),
  };
}
