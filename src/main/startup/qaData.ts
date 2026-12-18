import { app, dialog } from "electron/main";
import {
  closeSync,
  cpSync,
  existsSync,
  openSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "fs";
import { join, relative, resolve, sep } from "path";
import { QA_LABEL, QA_USER_DATA_DIR } from "./qaBuild";
import { installedDataDir, rewriteDataDirPaths } from "./userDataMigration";
import { trayStrings } from "../tray/trayStrings";

// Données d'un build QA (`qaBuild.ts`) : copie de celles de l'app installée,
// refaite au 1er lancement de chaque build (marqueur = libellé du build), pour
// tester avec ses vrais réglages et serveurs sans pouvoir abîmer l'app
// installée. Les dossiers des jeux, eux, restent les vrais.

const BUILD_MARKER = ".qa-build";
const LOCK_FILE = "lockfile";
// Caches de Chromium (régénérés, ~300 Mo) et verrou d'instance.
const SKIPPED_TOP_LEVEL = new Set(
  [
    "Cache",
    "Code Cache",
    "GPUCache",
    "GrShaderCache",
    "ShaderCache",
    "DawnGraphiteCache",
    "DawnWebGPUCache",
    "Crashpad",
    "DevToolsActivePort",
    LOCK_FILE,
  ].map((name) => name.toLowerCase()),
);

/**
 * Hors copie : caches et sauvegardes (ZIP du monde, copies de config, profils
 * ARK : plusieurs Go). Racine `backups/` et `servers/<id>/backups/`.
 */
function isCopied(relativePath: string): boolean {
  const segments = relativePath.toLowerCase().split(sep);
  if (SKIPPED_TOP_LEVEL.has(segments[0])) return false;
  if (segments[0] === "backups") return false;
  return !(segments[0] === "servers" && segments[2] === "backups");
}

/**
 * Une instance de Nexum (installée, portable ou QA) tient `lockfile` ouvert
 * sans partage d'écriture tant qu'elle tourne : l'ouvrir en écriture échoue
 * (EBUSY). Rien n'est écrit. `yarn dev` ne le tient pas (pas de verrou).
 */
function lockHeld(dataDir: string): boolean {
  try {
    closeSync(openSync(join(dataDir, LOCK_FILE), "r+"));
    return false;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    return code === "EBUSY" || code === "EPERM";
  }
}

// Langue de l'app installée : le store n'est pas encore ouvert.
function installedLanguage(sourceDir: string): "fr" | "en" {
  try {
    const config = JSON.parse(
      readFileSync(join(sourceDir, "config.json"), "utf8"),
    );
    return config.language === "en" ? "en" : "fr";
  } catch {
    return "fr";
  }
}

/**
 * Un dossier de sauvegarde choisi hors du dossier de données serait partagé :
 * la rotation de la QA effacerait de vraies sauvegardes. Vide = dossier par
 * défaut, donc dans le dossier QA.
 */
function clearBackupDirs(configPath: string): void {
  const config = JSON.parse(readFileSync(configPath, "utf8"));
  if (config.backupDir) config.backupDir = "";
  for (const serverConfig of Object.values(config.serversConfig ?? {})) {
    const backup = (serverConfig as { backup?: { backupDir?: string } }).backup;
    if (backup?.backupDir) backup.backupDir = "";
  }
  writeFileSync(configPath, JSON.stringify(config, null, "\t"), "utf8");
}

const emptyExceptLock = (directory: string): void => {
  if (!existsSync(directory)) return;
  for (const entry of readdirSync(directory)) {
    if (entry !== LOCK_FILE) {
      rmSync(join(directory, entry), { recursive: true, force: true });
    }
  }
};

/**
 * ⚠️ Copie d'abord dans `<dossier QA>.tmp`, assainie (chemins, `backupDir`),
 * puis déplacée : une copie interrompue ne laisse jamais un `config.json` qui
 * pointe vers les vrais dossiers de sauvegarde. Lève en cas d'échec.
 */
function copyInstalledData(sourceDir: string, qaDir: string): void {
  const marker = join(qaDir, BUILD_MARKER);
  if (existsSync(marker) && readFileSync(marker, "utf8") === QA_LABEL) return;
  if (!existsSync(join(sourceDir, "config.json"))) return; // Rien à copier.
  const stagingDir = `${qaDir}.tmp`;
  rmSync(stagingDir, { recursive: true, force: true });
  cpSync(sourceDir, stagingDir, {
    recursive: true,
    filter: (path) => isCopied(relative(sourceDir, path)),
  });
  rewriteDataDirPaths(stagingDir, sourceDir, qaDir);
  clearBackupDirs(join(stagingDir, "config.json"));
  // Le dossier QA ne peut pas être renommé (notre `lockfile` y est ouvert) :
  // on déplace son contenu. Tout ce qui y arrive est déjà assaini.
  emptyExceptLock(qaDir);
  for (const entry of readdirSync(stagingDir)) {
    renameSync(join(stagingDir, entry), join(qaDir, entry));
  }
  rmSync(stagingDir, { recursive: true, force: true });
  // En dernier : une copie interrompue est refaite au lancement suivant.
  writeFileSync(marker, QA_LABEL, "utf8");
}

export const sameDir = (first: string, second: string): boolean =>
  resolve(first).toLowerCase() === resolve(second).toLowerCase();

/**
 * Build QA, avant `ready`, une fois son verrou d'instance obtenu. Faux (et
 * l'app quitte) si l'app installée tourne : deux Nexum piloteraient les mêmes
 * serveurs ; ou si la copie échoue. NEXUM_QA_SOURCE_DIR : dossier source
 * isolé (tests), à la place des données de l'app installée.
 */
export function qaBuildCanStart(): boolean {
  const sourceDir =
    process.env.NEXUM_QA_SOURCE_DIR || installedDataDir(app.getPath("appData"));
  const qaDir = app.getPath("userData");
  const strings = trayStrings(installedLanguage(sourceDir));
  if (lockHeld(sourceDir)) {
    dialog.showErrorBox(strings.qaBlockedTitle, strings.qaBlockedBody);
    // ⚠️ `app.quit()` avant `ready` laissait le processus en vie, sans fenêtre.
    app.exit(0);
    return false;
  }
  // Variable de test restée définie : ne jamais vider les vraies données.
  if (sameDir(sourceDir, qaDir)) return true;
  try {
    copyInstalledData(sourceDir, qaDir);
    return true;
  } catch (error) {
    try {
      rmSync(`${qaDir}.tmp`, { recursive: true, force: true });
    } catch {
      // Fichier encore verrouillé : supprimé au prochain essai.
    }
    const reason = (error as NodeJS.ErrnoException).code ?? String(error);
    dialog.showErrorBox(strings.qaBlockedTitle, strings.qaCopyFailed(reason));
    app.exit(1);
    return false;
  }
}

/**
 * App installée (ou portable), avant `ready` : faux (et l'app quitte) si un
 * build QA tourne, qui pilote les mêmes serveurs.
 */
export function installedAppCanStart(): boolean {
  if (!lockHeld(join(app.getPath("appData"), QA_USER_DATA_DIR))) return true;
  const strings = trayStrings(installedLanguage(app.getPath("userData")));
  dialog.showErrorBox(strings.qaRunningTitle, strings.qaRunningBody);
  app.exit(0);
  return false;
}
