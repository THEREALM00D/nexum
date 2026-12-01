import type {
  ArkLaunchConfig,
  ArkLaunchImport,
} from "../../../../shared/types";
import { GUS_SECTION } from "../../../../shared/arkSettings";
import { AppError } from "../../../utils/appError";
import { readArkIni, writeArkIni } from "../config/arkIniFile";
import { arkConfigDir, arkGameUserSettingsPath } from "../savedDir";
import {
  ARK_MAX_PLAYERS,
  isSaveDirectory,
  validateArkLaunch,
} from "../launchConfig";
import { mapLaunchLine, type IniSetting } from "./mapLaunchLine";
import { lineSavedDirSuffix } from "./lineSavedDir";
import { parseLaunchLine, toInt } from "./parseLaunchLine";
import { findWorldLocations } from "./worldLocations";
import { findModSettings } from "./modSettings";

// MaxPlayers y est réécrit au démarrage avec la valeur effective (vérifié) :
// bonne valeur de repli quand la ligne n'a pas -WinLiveMaxPlayers.
const GAME_SESSION_SECTION = "/Script/Engine.GameSession";

// GameUserSettings.ini du dossier de données de la ligne (`Saved_<nom>`).
const gusPath = (serverPath: string, suffix: string) =>
  arkGameUserSettingsPath(arkConfigDir(serverPath, suffix));

function mapLine(serverPath: string, line: string) {
  const parsed = parseLaunchLine(line);
  const { doc } = readArkIni(gusPath(serverPath, lineSavedDirSuffix(parsed)));
  // Mêmes bornes que la ligne : une valeur hors bornes (MaxPlayers=300)
  // passait l'aperçu puis faisait échouer l'application.
  return mapLaunchLine(parsed, {
    rconPort: toInt(doc.get(GUS_SECTION, "RCONPort"), 1, 65535),
    maxPlayers: toInt(
      doc.get(GAME_SESSION_SECTION, "MaxPlayers"),
      1,
      ARK_MAX_PLAYERS,
    ),
  });
}

/**
 * Aperçu de l'import : config obtenue, monde le plus récent présélectionné
 * (sinon le dossier de la ligne), réglages qui iront dans l'INI.
 * Les conflits de ports et de dossier de données sont ajoutés par le handler
 * (il connaît les autres serveurs).
 */
export function previewLaunchImport(
  serverPath: string,
  line: string,
): Omit<ArkLaunchImport, "conflicts" | "savedDirInUse"> {
  const mapped = mapLine(serverPath, line);
  const suffix = mapped.launch.savedDirSuffix;
  const worlds = findWorldLocations(serverPath, suffix, mapped.launch.map);
  const notices = [...mapped.notices];
  if (worlds.length === 0) {
    notices.push({ code: "worldNotFound", detail: mapped.launch.map });
  }
  return {
    launch: {
      ...mapped.launch,
      saveDirectory: worlds[0]?.saveDirectory ?? mapped.lineSaveDirectory,
    },
    iniKeys: mapped.ini.map((setting) => setting.key),
    lineSaveDirectory: mapped.lineSaveDirectory,
    worlds,
    notices,
    modSettings: findModSettings(serverPath, suffix),
  };
}

/**
 * Config à enregistrer et réglages écrits dans GameUserSettings.ini (copie
 * `.backup`). La ligne est relue ici, jamais reprise du renderer ; seul le
 * dossier du monde vient du choix de l'utilisateur.
 */
export function applyLaunchImport(
  serverPath: string,
  line: string,
  saveDirectory: unknown,
): ArkLaunchConfig {
  if (typeof line !== "string" || !isSaveDirectory(saveDirectory)) {
    throw new AppError("ARK_SAVE_DIR_INVALID", {
      name: String(saveDirectory),
    });
  }
  const mapped = mapLine(serverPath, line);
  const launch = { ...mapped.launch, saveDirectory };
  // Même contrôle que l'onglet Essentiels (ports identiques, carte…) : rien
  // n'est écrit si la config serait refusée là-bas.
  const invalid = validateArkLaunch(launch);
  if (invalid) throw new Error(invalid);
  writeIniSettings(gusPath(serverPath, launch.savedDirSuffix), mapped.ini);
  return launch;
}

function writeIniSettings(path: string, settings: IniSetting[]): void {
  if (settings.length === 0) return;
  const file = readArkIni(path);
  const before = file.doc.toText();
  for (const { section, key, value } of settings) {
    file.doc.set(section, key, value);
  }
  // Valeurs déjà dans le fichier (cas courant : le serveur y recopie les
  // options `?`) : rien n'est écrit, la copie `.backup` existante reste.
  if (file.doc.toText() !== before) writeArkIni(path, file);
}
