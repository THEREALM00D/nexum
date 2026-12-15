import { join } from "path";
import { readdirSync, renameSync, rmSync } from "fs";
import { AppError } from "../utils/appError";
import { extractZipSafely } from "../utils/zipExtract";

/**
 * Extrait l'archive de SteamCMD dans `destinationDir`, en passant par un
 * dossier à part : un `steamcmd.exe` à moitié écrit ferait passer
 * `isInstalled()` pour vrai. Pas d'`Expand-Archive` : son `-DestinationPath`
 * lit `[` `]` comme des jokers (dossier existant refusé).
 */
export async function extractSteamCmd(
  zipPath: string,
  destinationDir: string,
): Promise<void> {
  const extractDir = join(destinationDir, "extract-tmp");
  try {
    rmSync(extractDir, { recursive: true, force: true });
    await extractZipSafely(zipPath, extractDir);
    for (const entry of readdirSync(extractDir)) {
      const target = join(destinationDir, entry);
      rmSync(target, { recursive: true, force: true });
      renameSync(join(extractDir, entry), target);
    }
  } catch (error) {
    throw new AppError("STEAMCMD_EXTRACT_FAILED", {
      reason: error instanceof Error ? error.message : String(error),
    });
  } finally {
    // Un fichier encore tenu (antivirus) ne doit pas masquer l'erreur codée.
    try {
      rmSync(extractDir, { recursive: true, force: true });
    } catch {
      // reste du dossier temporaire : supprimé à la prochaine extraction
    }
  }
}
