import { join } from "path";
import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import type {
  ArkGameLists,
  ArkListName,
  ArkSettingChange,
  ArkSettingsState,
} from "../../../../shared/types";
import { appError } from "../../../utils/appError";
import { arkConfigLockedError } from "./configLock";
import { readIniText, writeIniText } from "../../../utils/iniText";
import { backupBeforeWrite } from "../../../utils/ini";
import {
  GAME_INI_REL_PATH,
  GAME_USER_SETTINGS_REL_PATH,
  readGameUserSettings,
} from "../gameUserSettingsIni";
import {
  essentialFieldValues,
  splitEssentialChanges,
} from "../config/launchFields";
import { readArkSettings, writeArkSettings } from "../config/settingsStore";
import { readGameLists, writeGameList } from "../config/lists/gameLists";

type Result = { success: boolean; error?: string };
type RawFile = "gus" | "game";

const RAW_PATHS: Record<RawFile, string> = {
  gus: GAME_USER_SETTINGS_REL_PATH,
  game: GAME_INI_REL_PATH,
};
// Object.hasOwn : `file in RAW_PATHS` acceptait `toString` ou `__proto__`.
const isRawFile = (file: unknown): file is RawFile =>
  typeof file === "string" && Object.hasOwn(RAW_PATHS, file);

// Onglets Réglages de jeu et Fichiers bruts de la page Config ARK. Toujours
// un serverId explicite. ⚠️ Le serveur réécrit GameUserSettings.ini ET
// Game.ini à l'arrêt avec ce qu'il a lu au démarrage (vérifié) : écriture
// refusée tant qu'il tourne.
export function registerArkSettingsHandlers(ctx: IpcContext): void {
  const lockedError = (serverId: string) => arkConfigLockedError(ctx, serverId);

  // Champs de l'onglet Essentiels hors catalogue (config de lancement de
  // Nexum, nom, mots de passe, PvE, RCON) avec les réglages du catalogue :
  // un seul brouillon.
  ipcMain.handle(
    "ark:settings:read",
    (_, serverId: string): ArkSettingsState => {
      const launch = ctx.getArkConfig(serverId);
      const serverPath = ctx.getServerPath(serverId);
      const state = readArkSettings(serverPath, launch.launchOptions);
      return {
        ...state,
        values: {
          ...state.values,
          ...essentialFieldValues(launch, readGameUserSettings(serverPath)),
        },
      };
    },
  );

  ipcMain.handle(
    "ark:settings:write",
    (_, serverId: string, changes: ArkSettingChange[]): Result => {
      const locked = lockedError(serverId);
      if (locked) return { success: false, error: locked };
      try {
        const current = ctx.getArkConfig(serverId);
        const serverPath = ctx.getServerPath(serverId);
        // Tout est validé avant la 1re écriture (carte, ports, bornes).
        const { patch, ini, rest } = splitEssentialChanges(
          Array.isArray(changes) ? changes : [],
          current,
        );
        const launchOptions = writeArkSettings(
          serverPath,
          rest,
          current.launchOptions,
          ini,
        );
        ctx.updateArkConfig(serverId, { ...patch, launchOptions });
        return { success: true };
      } catch (error) {
        return { success: false, error: String((error as Error).message) };
      }
    },
  );

  ipcMain.handle("ark:lists:read", (_, serverId: string): ArkGameLists =>
    readGameLists(ctx.getServerPath(serverId)),
  );

  ipcMain.handle(
    "ark:lists:write",
    (_, serverId: string, list: ArkListName, data: unknown): Result => {
      const locked = lockedError(serverId);
      if (locked) return { success: false, error: locked };
      try {
        writeGameList(ctx.getServerPath(serverId), list, data);
        return { success: true };
      } catch (error) {
        return { success: false, error: String((error as Error).message) };
      }
    },
  );

  ipcMain.handle(
    "ark:rawIni:read",
    (_, serverId: string, file: RawFile): string => {
      if (!isRawFile(file)) return "";
      const path = join(ctx.getServerPath(serverId), RAW_PATHS[file]);
      return readIniText(path)?.text ?? "";
    },
  );

  // Texte écrit tel quel (encodage et fins de ligne du fichier gardés),
  // après une copie `.backup`.
  ipcMain.handle(
    "ark:rawIni:write",
    (_, serverId: string, file: RawFile, text: string): Result => {
      const locked = lockedError(serverId);
      if (locked) return { success: false, error: locked };
      if (!isRawFile(file) || typeof text !== "string") {
        return {
          success: false,
          error: appError("ARK_SETTING_UNKNOWN", { key: String(file) }),
        };
      }
      try {
        const path = join(ctx.getServerPath(serverId), RAW_PATHS[file]);
        const current = readIniText(path);
        backupBeforeWrite(path);
        writeIniText(path, text, current ?? { encoding: "utf8", eol: "\r\n" });
        return { success: true };
      } catch (error) {
        return { success: false, error: String((error as Error).message) };
      }
    },
  );
}
