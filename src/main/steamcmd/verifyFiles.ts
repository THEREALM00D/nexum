import type { GameType, VerifyFilesResult } from "../../shared/types";
import { appError } from "../utils/appError";
import { lt } from "../i18n/logStrings";
import { runAppUpdate } from "./appUpdate";
import {
  contentLogSince,
  contentLogSize,
  settleAsideManifest,
} from "./deniedManifest";
import { STEAM_APP_IDS, type SteamCMD } from "./SteamCMD";

// Bilan d'une validation, lu dans `logs/content_log.txt` (vérifié sur le
// serveur de test) : rien à réparer = aucune ligne `update started` ; sinon
// `AppID <id> update started : download 0/<compressé>, …, stage 0/<octets>`
// puis `AppID <id> starting commit from "…" to "<dossier>" : N updated, …`.
// ⚠️ `app_update` installe aussi les redistribuables Steam (AppID 228980) dans
// le dossier du serveur, et un autre SteamCMD peut écrire en même temps : ne
// compter que les lignes de l'AppID du jeu et de ce dossier.
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const folderOf = (path: string) =>
  path
    .replace(/[\\/]+/g, "\\")
    .replace(/\\$/, "")
    .toLowerCase();

/**
 * Fichiers retéléchargés et octets réécrits (2e nombre de `stage` : le 1er de
 * `download` part de 0). Sans commit de ce dossier : rien n'a été réparé.
 */
export function repairedFrom(
  log: string,
  appId: string,
  installPath: string,
): { files: number; bytes: number } {
  const app = `AppID ${escape(appId)} `;
  const folder = folderOf(installPath);
  let files = 0;
  for (const match of log.matchAll(
    new RegExp(
      `${app}starting commit from .*? to "([^"]+)" : (\\d+) updated`,
      "g",
    ),
  ))
    if (folderOf(match[1]) === folder) files += Number(match[2]);
  if (files === 0) return { files: 0, bytes: 0 };
  let bytes = 0;
  for (const match of log.matchAll(
    new RegExp(`${app}update started : .*?stage \\d+\\/(\\d+)`, "g"),
  ))
    bytes += Number(match[1]);
  return { files, bytes };
}

/** Serveurs dont les fichiers sont en cours de vérification (pas de démarrage). */
const verifying = new Set<string>();
export const isVerifyingFiles = (serverId: string) => verifying.has(serverId);

/**
 * Vérifie les fichiers du serveur sans changer sa version. ⚠️ `app_update …
 * validate` installe toujours le **dernier** build (et Steam refuse en
 * anonyme un ancien build, voir deniedManifest.ts) : lancé seulement si le
 * serveur est **confirmé** à jour. Une version inconnue (Steam lent ou
 * injoignable, manifeste illisible) est refusée : sinon un nouveau build
 * pouvait s'installer sans la sauvegarde du monde d'une mise à jour.
 */
export async function verifyGame(
  steamcmd: SteamCMD,
  serverId: string,
  gameType: GameType,
  installPath: string,
  onProgress: (line: string) => void,
): Promise<VerifyFilesResult> {
  if (verifying.has(serverId))
    return { success: false, error: appError("STEAMCMD_VERIFY_IN_PROGRESS") };
  verifying.add(serverId);
  try {
    if (!steamcmd.isInstalled()) {
      const installed = await steamcmd.install(onProgress);
      if (!installed.success) return installed;
    }
    const appId = STEAM_APP_IDS[gameType];
    // 2e essai interrompu d'une mise à jour : manifeste remis (deniedManifest.ts).
    settleAsideManifest(installPath, appId);
    const update = await steamcmd.checkForUpdate(installPath, appId);
    // Bibliothèque Steam : c'est Steam qui vérifie ses fichiers.
    if (update.steamLibrary)
      return {
        success: false,
        error: appError("STEAMCMD_VERIFY_STEAM_LIBRARY"),
      };
    if (!update.upToDate)
      return {
        success: false,
        error: update.requiredBuild
          ? appError("STEAMCMD_VERIFY_UPDATE_AVAILABLE", {
              build: update.requiredBuild,
            })
          : appError("STEAMCMD_VERIFY_VERSION_UNKNOWN"),
      };
    const target = steamcmd.updateTarget(appId);
    onProgress(lt().verifyingFiles);
    const offset = contentLogSize(target.steamcmdDir);
    const result = await runAppUpdate(target, installPath, onProgress, null);
    if (!result.success) return { success: false, error: result.error };
    const repaired = repairedFrom(
      contentLogSince(target.steamcmdDir, offset),
      appId,
      installPath,
    );
    onProgress(
      repaired.files > 0
        ? lt().filesRepaired(repaired.files, repaired.bytes)
        : lt().filesIntact,
    );
    return {
      success: true,
      repairedFiles: repaired.files,
      repairedBytes: repaired.bytes,
    };
  } finally {
    verifying.delete(serverId);
  }
}
