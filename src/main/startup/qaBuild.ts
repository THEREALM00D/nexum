import { app } from "electron/main";

// Build QA d'une PR (`.github/workflows/qa-build.yml`) : exe portable « Nexum
// QA » qui tourne à côté de l'app installée, sur une copie de ses données
// (`qaData.ts`). Libellé injecté au build par electron.vite.config.ts
// (variable NEXUM_QA_LABEL, ex. « PR #318 · 1a2b3c4 ») ; vide = build normal.
export const QA_LABEL = import.meta.env.MAIN_VITE_QA_LABEL ?? "";
export const isQaBuild = QA_LABEL !== "";

// Doit correspondre à `-c.appId` du workflow QA : regroupement de la barre des
// tâches et notifications Windows à part de l'app installée.
export const QA_APP_USER_MODEL_ID = "com.serverforge.app.qa";

/**
 * Vrai en dev et en build QA : l'app tourne à côté de l'app installée et
 * pilote ses vrais serveurs de jeu. Pas de démarrage auto, pas d'adoption,
 * pas de « Lancer avec Windows », pas de mise à jour automatique.
 */
export const runsBesideInstalledApp = (): boolean =>
  !app.isPackaged || isQaBuild;

/** Dossier de données d'un build QA, dans %APPDATA%. */
export const QA_USER_DATA_DIR = "Nexum-QA";
