import type { UpdateCheckResult, VerifyFilesResult } from "../../shared/types";
import { appError } from "../utils/appError";
import { lt } from "../i18n/logStrings";
import { runAppUpdate, type AppUpdateTarget } from "./appUpdate";
import { contentLogSince, contentLogSize } from "./deniedManifest";

// Bilan d'une validation, lu dans `logs/content_log.txt` (vérifié sur de vrais
// journaux) : sans fichier à réparer, aucune ligne `update started` ; avec,
// `update started : download X/Y, …` puis
// `starting commit from "…" to "…" : N updated, M moved, K deleted files`.
// Taille réécrite : 2e nombre de `stage X/Y` (vérifié sur le serveur de test :
// un fichier abîmé de 9 398 octets → `download 0/1600, …, stage 0/9398`,
// `download` donne la taille compressée et part de 0).
const STAGED = /update started : .*?stage \d+\/(\d+)/g;
const COMMIT = /starting commit from .*? : (\d+) updated/g;

const sumOf = (text: string, pattern: RegExp) =>
  [...text.matchAll(pattern)].reduce((sum, match) => sum + Number(match[1]), 0);

/** Fichiers retéléchargés et octets d'après la partie du journal de ce lancement. */
export function repairedFrom(log: string): { files: number; bytes: number } {
  return { files: sumOf(log, COMMIT), bytes: sumOf(log, STAGED) };
}

/**
 * Vérifie les fichiers du serveur sans changer sa version. ⚠️ `app_update …
 * validate` installe toujours le **dernier** build (et Steam refuse en
 * anonyme un ancien build, voir deniedManifest.ts) : refusé quand une mise à
 * jour est connue, Mettre à jour vérifie déjà les fichiers. Steam injoignable
 * (`requiredBuild` nul) : lancé quand même, SteamCMD échouera de lui-même.
 */
export async function verifyGameFiles(
  target: AppUpdateTarget,
  installPath: string,
  update: UpdateCheckResult,
  onProgress: (line: string) => void,
): Promise<VerifyFilesResult> {
  // Bibliothèque Steam : c'est Steam qui vérifie ses fichiers.
  if (update.steamLibrary)
    return { success: false, error: appError("STEAMCMD_VERIFY_STEAM_LIBRARY") };
  if (update.requiredBuild && !update.upToDate)
    return {
      success: false,
      error: appError("STEAMCMD_VERIFY_UPDATE_AVAILABLE", {
        build: update.requiredBuild,
      }),
    };
  onProgress(lt().verifyingFiles);
  const offset = contentLogSize(target.steamcmdDir);
  const result = await runAppUpdate(target, installPath, onProgress, null);
  if (!result.success) return { success: false, error: result.error };
  const repaired = repairedFrom(contentLogSince(target.steamcmdDir, offset));
  onProgress(
    repaired.files > 0 || repaired.bytes > 0
      ? lt().filesRepaired(repaired.files, repaired.bytes)
      : lt().filesIntact,
  );
  return {
    success: true,
    repairedFiles: repaired.files,
    repairedBytes: repaired.bytes,
  };
}
