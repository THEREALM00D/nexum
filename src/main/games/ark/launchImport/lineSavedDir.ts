import { basename, dirname } from "path";
import { isArkSavedDirSuffix } from "../../../../shared/arkSavedDir";
import { parseLaunchLine, type ParsedLaunchLine } from "./parseLaunchLine";

/** Valeur de `-saveddirsuffix=` si elle est valide, sinon "". */
export const optionSavedDirSuffix = (value: string | null): string =>
  value && isArkSavedDirSuffix(value) ? value : "";

/**
 * Dossier de données de la ligne (`-saveddirsuffix=`), avant tout le reste :
 * l'INI à relire (port RCON, joueurs max) est dans ce dossier.
 */
export function lineSavedDirSuffix(parsed: ParsedLaunchLine): string {
  const option = parsed.dash.find(
    (candidate) => candidate.name.toLowerCase() === "saveddirsuffix",
  );
  return optionSavedDirSuffix(option?.value ?? null);
}

/** Même chose depuis le texte de la ligne (handler d'application). */
export const launchLineSavedDirSuffix = (line: string): string =>
  lineSavedDirSuffix(parseLaunchLine(line));

/**
 * Dossier de données d'un log trouvé (`…/ShooterGame/Saved_<nom>/Logs/x.log`
 * → `<nom>`, `Saved` → "").
 */
export function logSavedDirSuffix(logPath: string): string {
  const folder = basename(dirname(dirname(logPath)));
  return /^Saved_/i.test(folder) ? folder.slice("Saved_".length) : "";
}
