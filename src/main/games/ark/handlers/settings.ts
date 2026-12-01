import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import type {
  ArkFolderServer,
  ArkGameLists,
  ArkListName,
  ArkSettingChange,
  ArkSettingsState,
} from "../../../../shared/types";
import { appError } from "../../../utils/appError";
import { arkConfigLockedError } from "./configLock";
import { readIniText, writeIniText } from "../../../utils/iniText";
import { backupBeforeWrite } from "../../../utils/ini";
import { readGameUserSettings } from "../gameUserSettingsIni";
import {
  arkConfigDir,
  arkGameIniPath,
  arkGameUserSettingsPath,
} from "../savedDir";
import { savedDirInUseError } from "../config/savedDirInUse";
import { seedConfigDir } from "../config/seedConfigDir";
import { serversSharingFolder } from "../mods/usedMods";
import {
  essentialFieldValues,
  splitEssentialChanges,
} from "../config/launchFields";
import { readArkSettings, writeArkSettings } from "../config/settingsStore";
import { readGameLists, writeGameList } from "../config/lists/gameLists";

type Result = { success: boolean; error?: string };
type RawFile = "gus" | "game";

const RAW_PATHS: Record<RawFile, (configDir: string) => string> = {
  gus: arkGameUserSettingsPath,
  game: arkGameIniPath,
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
  // Dossier de config du serveur : `Saved_<nom>` s'il a un dossier de données.
  const configDirOf = (serverId: string) =>
    arkConfigDir(
      ctx.getServerPath(serverId),
      ctx.getArkConfig(serverId).savedDirSuffix,
    );

  // Champs de l'onglet Essentiels hors catalogue (config de lancement de
  // Nexum, nom, mots de passe, PvE, RCON) avec les réglages du catalogue :
  // un seul brouillon.
  ipcMain.handle(
    "ark:settings:read",
    (_, serverId: string): ArkSettingsState => {
      const launch = ctx.getArkConfig(serverId);
      const configDir = configDirOf(serverId);
      const state = readArkSettings(configDir, launch.launchOptions);
      return {
        ...state,
        values: {
          ...state.values,
          ...essentialFieldValues(launch, readGameUserSettings(configDir)),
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
        // Tout est validé avant la 1re écriture (carte, ports, bornes).
        const { patch, ini, rest } = splitEssentialChanges(
          Array.isArray(changes) ? changes : [],
          current,
        );
        const inUse =
          patch.savedDirSuffix !== undefined &&
          savedDirInUseError(ctx, serverId, patch.savedDirSuffix);
        if (inUse) return { success: false, error: inUse };
        const serverPath = ctx.getServerPath(serverId);
        const suffix = patch.savedDirSuffix ?? current.savedDirSuffix;
        // Nouveau dossier encore vide : il part de la config actuelle (nom,
        // mots de passe, réglages), pas du défaut du jeu.
        if (suffix !== current.savedDirSuffix)
          seedConfigDir(serverPath, current.savedDirSuffix, suffix);
        // ⚠️ Dossier de la NOUVELLE config : un changement de dossier de
        // données et des réglages enregistrés ensemble vont dans le nouveau.
        const launchOptions = writeArkSettings(
          arkConfigDir(serverPath, suffix),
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

  // Autres serveurs ARK de la même installation et leur dossier de données :
  // l'onglet Essentiels prévient quand deux d'entre eux partagent `Saved`.
  ipcMain.handle("ark:sharedFolder", (_, serverId: string): ArkFolderServer[] =>
    serversSharingFolder(ctx, serverId)
      .filter((id) => id !== serverId)
      .map((id) => ({
        id,
        name: ctx.servers.list().find((server) => server.id === id)?.name ?? id,
        savedDirSuffix: ctx.getArkConfig(id).savedDirSuffix,
      })),
  );

  ipcMain.handle("ark:lists:read", (_, serverId: string): ArkGameLists =>
    readGameLists(configDirOf(serverId)),
  );

  ipcMain.handle(
    "ark:lists:write",
    (_, serverId: string, list: ArkListName, data: unknown): Result => {
      const locked = lockedError(serverId);
      if (locked) return { success: false, error: locked };
      try {
        writeGameList(configDirOf(serverId), list, data);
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
      const path = RAW_PATHS[file](configDirOf(serverId));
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
        const path = RAW_PATHS[file](configDirOf(serverId));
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
