import { existsSync } from "fs";
import { join } from "path";
import type {
  ArkCopyMod,
  ArkCopyPreview,
  ArkCopyRequest,
  ArkCopyResult,
  ArkLaunchConfig,
  ArkMod,
} from "../../../../shared/types";
import { arkModState } from "../../../../shared/arkMods";
import type { IpcContext } from "../../../ipc/context";
import { createConfigBackup } from "../../../backup/config/configBackups";
import { AppError, appError } from "../../../utils/appError";
import { GAME_USER_SETTINGS_REL_PATH } from "../gameUserSettingsIni";
import { arkConfigLockedError } from "../handlers/configLock";
import { readModLibrary } from "../mods/modLibrary";
import { folderInUse, serversSharingFolder } from "../mods/usedMods";
import { prepareIniCopy, type IniCopy } from "./copyIni";
import {
  changedOptions,
  copiedMods,
  copiedOptions,
  sourceMods,
} from "./copyLaunch";

interface PreparedCopy {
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

/** Tout ce que la copie changerait chez une cible, sans rien écrire. */
function prepareCopy(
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
  // Source jamais lancée : sans ses fichiers, « identique » viderait la cible.
  if (writesIni && !existsSync(join(sourcePath, GAME_USER_SETTINGS_REL_PATH)))
    throw new AppError("ARK_COPY_NO_CONFIG");
  const ini = writesIni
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
    }),
  };

  const libraries = [readModLibrary(sourcePath), readModLibrary(targetPath)];
  const named = ({ id }: ArkMod): ArkCopyMod => ({
    id,
    name: libraries.map((library) => library.get(id)?.name).find(Boolean) ?? "",
  });
  const isIn = (list: ArkMod[]) => (mod: ArkMod) =>
    list.some((other) => other.id === mod.id);
  const blocked =
    arkConfigLockedError(ctx, targetId) ??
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
      alsoChanged: writesIni
        ? folder
            .filter((id) => id !== targetId)
            .map(
              (id) =>
                ctx.servers.list().find((server) => server.id === id)?.name ??
                id,
            )
        : [],
      addedMods: mods.filter((mod) => !isIn(target.mods)(mod)).map(named),
      removedMods: target.mods.filter((mod) => !isIn(mods)(mod)).map(named),
      modsChanged: !sameMods(
        mods.filter(isIn(target.mods)),
        target.mods.filter(isIn(mods)),
      ),
      settings: ini?.settings ?? [],
      modSettings: ini?.modSettings ?? [],
      options: changedOptions(target, launch),
    },
  };
}

export const previewCopy = (
  ctx: IpcContext,
  request: ArkCopyRequest,
): ArkCopyPreview[] =>
  request.targetIds.map(
    (targetId) => prepareCopy(ctx, request, targetId).preview,
  );

/**
 * Copie vers chaque cible : tout est préparé avant sa 1re écriture, et l'échec
 * de l'une n'arrête pas les autres. Copie de la config de la cible avant,
 * même si l'option « avant enregistrement » est décochée.
 */
export function applyCopy(
  ctx: IpcContext,
  request: ArkCopyRequest,
): ArkCopyResult[] {
  return request.targetIds.map((targetId) => {
    try {
      const { preview, launch, ini } = prepareCopy(ctx, request, targetId);
      if (preview.blocked)
        return { serverId: targetId, error: preview.blocked };
      if (ini) {
        createConfigBackup(ctx, targetId, "beforeSave");
        ini.write();
      }
      const { mods, launchOptions, maxPlayers, battlEye } = launch;
      ctx.updateArkConfig(targetId, {
        mods,
        launchOptions,
        maxPlayers,
        battlEye,
      });
      return { serverId: targetId };
    } catch (error) {
      return { serverId: targetId, error: String((error as Error).message) };
    }
  });
}
