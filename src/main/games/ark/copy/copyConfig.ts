import type {
  ArkCopyPreview,
  ArkCopyRequest,
  ArkCopyResult,
} from "../../../../shared/types";
import type { IpcContext } from "../../../ipc/context";
import { createConfigBackup } from "../../../backup/config/configBackups";
import { serversSharingFolder } from "../../../servers/sharedFolder";
import { prepareCopy } from "./prepareCopy";

export const previewCopy = (
  ctx: IpcContext,
  request: ArkCopyRequest,
): ArkCopyPreview[] =>
  request.targetIds.map(
    (targetId) => prepareCopy(ctx, request, targetId).preview,
  );

/**
 * Copie de la config d'une cible et des serveurs qui utilisent les mêmes
 * fichiers, même si leur option « avant enregistrement » est décochée.
 */
function backUpTarget(
  ctx: IpcContext,
  request: ArkCopyRequest,
  targetId: string,
): void {
  const { preview, ini } = prepareCopy(ctx, request, targetId);
  if (preview.blocked || !ini?.changes) return;
  for (const serverId of serversSharingFolder(ctx, targetId))
    createConfigBackup(ctx, serverId, "beforeSave");
}

function writeTarget(
  ctx: IpcContext,
  request: ArkCopyRequest,
  targetId: string,
): string | undefined {
  const { preview, launch, ini } = prepareCopy(ctx, request, targetId);
  if (preview.blocked) return preview.blocked;
  ini?.write();
  const { mods, launchOptions, maxPlayers, battlEye } = launch;
  ctx.updateArkConfig(targetId, { mods, launchOptions, maxPlayers, battlEye });
  return undefined;
}

const errorOf = (run: () => string | undefined | void): string | undefined => {
  try {
    return run() ?? undefined;
  } catch (error) {
    return String((error as Error).message);
  }
};

/**
 * Copie vers chaque cible ; l'échec de l'une n'arrête pas les autres. ⚠️ Toutes
 * les copies de config d'abord : deux cibles du même dossier écrivent les
 * mêmes fichiers, celle de la 2e contiendrait sinon l'état d'après.
 */
export function applyCopy(
  ctx: IpcContext,
  request: ArkCopyRequest,
): ArkCopyResult[] {
  const failed = new Map(
    request.targetIds.map((targetId) => [
      targetId,
      errorOf(() => backUpTarget(ctx, request, targetId)),
    ]),
  );
  return request.targetIds.map((targetId) => {
    const error =
      failed.get(targetId) ??
      errorOf(() => writeTarget(ctx, request, targetId));
    return error ? { serverId: targetId, error } : { serverId: targetId };
  });
}
