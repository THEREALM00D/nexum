import { existsSync } from "fs";
import { join } from "path";
import type {
  ArkCopyMod,
  ArkCopyPreview,
  ArkCopyRequest,
  ArkLaunchConfig,
  ArkMod,
} from "../../../../shared/types";
import { arkModState } from "../../../../shared/arkMods";
import type { IpcContext } from "../../../ipc/context";
import { appError } from "../../../utils/appError";
import { readArkIni } from "../config/arkIniFile";
import { GAME_USER_SETTINGS_REL_PATH } from "../gameUserSettingsIni";
import { arkConfigLockedError } from "../handlers/configLock";
import { arkServerConfig } from "../serverConfig";
import { readModLibrary } from "../mods/modLibrary";
import {
  folderInUse,
  serversSharingFolder,
} from "../../../servers/sharedFolder";
import { prepareIniCopy, type IniCopy } from "./copyIni";
import {
  changedOptions,
  copiedMods,
  copiedOptions,
  lostConversionMod,
  platformDiffers,
  sourceMods,
} from "./copyLaunch";

export interface PreparedCopy {
  preview: ArkCopyPreview;
  launch: ArkLaunchConfig;
  ini: IniCopy | null;
}

const sameMods = (first: ArkMod[], second: ArkMod[]) =>
  first.length === second.length &&
  first.every(
    (mod, index) =>
      mod.id === second[index].id &&
      arkModState(mod) === arkModState(second[index]),
  );

/**
 * Vrai si le serveur a déjà démarré. Pas l'existence de l'INI (Nexum le crée
 * dès le 1er réglage) ni une section précise : un vrai serveur peut ne pas
 * avoir `[/Script/Engine.GameSession]`. Le jeu seul écrit un log ou des
 * sections `/Script/…`.
 */
const everStarted = (serverPath: string) =>
  existsSync(arkServerConfig.getLogFilePath(serverPath)) ||
  readArkIni(join(serverPath, GAME_USER_SETTINGS_REL_PATH))
    .doc.sections()
    .some((section) => section.toLowerCase().startsWith("/script/"));

/** Tout ce que la copie changerait chez une cible, sans rien écrire. */
export function prepareCopy(
  ctx: IpcContext,
  request: ArkCopyRequest,
  targetId: string,
): PreparedCopy {
  const { sourceId, parts, modsMode } = request;
  const has = (part: ArkCopyRequest["parts"][number]) => parts.includes(part);
  const source = ctx.getArkConfig(sourceId);
  const target = ctx.getArkConfig(targetId);
  const sourcePath = ctx.getServerPath(sourceId);
  const targetPath = ctx.getServerPath(targetId);
  const wantsIni = has("settings") || has("modSettings");
  const folder = serversSharingFolder(ctx, targetId);
  // Même installation : mêmes fichiers INI, rien à copier.
  const sharedConfig = wantsIni && folder.includes(sourceId);
  const writesIni = wantsIni && !sharedConfig;
  const noConfig = writesIni && !everStarted(sourcePath);
  const ini =
    writesIni && !noConfig
      ? prepareIniCopy(sourcePath, targetPath, {
          settings: has("settings"),
          modSettings: has("modSettings"),
        })
      : null;

  const mods = has("mods")
    ? copiedMods(sourceMods(source), target.mods, modsMode)
    : target.mods;
  const launch: ArkLaunchConfig = {
    ...target,
    mods,
    ...(has("launchOptions")
      ? { maxPlayers: source.maxPlayers, battlEye: source.battlEye }
      : {}),
    launchOptions: copiedOptions(source.launchOptions, target.launchOptions, {
      launchOptions: has("launchOptions"),
      cluster: has("cluster"),
      mods: has("mods") ? modsMode : null,
    }),
  };

  const nameOf = (id: string) =>
    ctx.servers.list().find((server) => server.id === id)?.name ?? id;
  const libraries = [readModLibrary(sourcePath), readModLibrary(targetPath)];
  const named = ({ id }: ArkMod): ArkCopyMod => ({
    id,
    name: libraries.map((library) => library.get(id)?.name).find(Boolean) ?? "",
  });
  const isIn = (list: ArkMod[]) => (mod: ArkMod) =>
    list.some((other) => other.id === mod.id);
  const addedMods = mods.filter((mod) => !isIn(target.mods)(mod));
  const lostConversion = lostConversionMod(target, launch);
  const blocked =
    arkConfigLockedError(ctx, targetId) ??
    (noConfig
      ? appError("ARK_COPY_NO_CONFIG", { server: nameOf(sourceId) })
      : null) ??
    (writesIni && folderInUse(ctx, targetId)
      ? appError("ARK_COPY_FOLDER_RUNNING")
      : null);
  return {
    launch,
    ini,
    preview: {
      serverId: targetId,
      blocked,
      sharedConfig,
      // Leurs réglages changent aussi : mêmes fichiers.
      alsoChanged: ini?.changes
        ? folder.filter((id) => id !== targetId).map(nameOf)
        : [],
      map: target.map,
      addedMods: addedMods.map(named),
      removedMods: [
        ...target.mods.filter((mod) => !isIn(mods)(mod)),
        ...(lostConversion ? [lostConversion] : []),
      ].map(named),
      platformDiffers: addedMods.length > 0 && platformDiffers(source, launch),
      modsChanged: !sameMods(
        mods.filter(isIn(target.mods)),
        target.mods.filter(isIn(mods)),
      ),
      settings: ini?.settings ?? [],
      resetSettings: ini?.resetSettings ?? [],
      modSettings: ini?.modSettings ?? [],
      options: changedOptions(target, launch),
    },
  };
}
