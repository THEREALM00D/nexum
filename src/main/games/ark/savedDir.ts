import { join } from "path";
import { arkSavedDirName } from "../../../shared/arkSavedDir";

/**
 * Chemins du dossier de données d'un serveur ARK (`Saved` ou `Saved_<nom>`,
 * voir `src/shared/arkSavedDir.ts`). Seul endroit qui les construit : tout
 * ce qui lit la config, le log ou le monde d'un serveur passe par ici.
 */
export const arkSavedDir = (serverPath: string, suffix: string) =>
  join(serverPath, "ShooterGame", arkSavedDirName(suffix));

export const arkConfigDir = (serverPath: string, suffix: string) =>
  join(arkSavedDir(serverPath, suffix), "Config", "WindowsServer");

export const arkGameUserSettingsPath = (configDir: string) =>
  join(configDir, "GameUserSettings.ini");

export const arkGameIniPath = (configDir: string) =>
  join(configDir, "Game.ini");

export const arkLogsDir = (serverPath: string, suffix: string) =>
  join(arkSavedDir(serverPath, suffix), "Logs");
