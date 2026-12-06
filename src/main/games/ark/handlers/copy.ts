import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import type {
  ArkCopyPart,
  ArkCopyPreview,
  ArkCopyRequest,
  ArkCopyResult,
} from "../../../../shared/types";
import { ARK_COPY_PARTS } from "../../../../shared/arkCopy";
import { AppError } from "../../../utils/appError";
import { applyCopy, previewCopy } from "../copy/copyConfig";

/** Demande du renderer revalidée : serveurs ARK connus, cases connues. */
function checkedRequest(ctx: IpcContext, raw: unknown): ArkCopyRequest {
  const request = (raw ?? {}) as Partial<ArkCopyRequest>;
  const isArk = (id: unknown): id is string =>
    ctx.servers
      .list()
      .some((server) => server.id === id && server.gameType === "ark") &&
    !!ctx.getServerPath(String(id));
  const { sourceId } = request;
  if (!isArk(sourceId))
    throw new AppError("SERVER_NOT_FOUND", { id: String(sourceId) });
  const listOf = (value: unknown): unknown[] =>
    Array.isArray(value) ? value : [];
  return {
    sourceId,
    targetIds: [...new Set(listOf(request.targetIds).filter(isArk))].filter(
      (id) => id !== sourceId,
    ),
    parts: listOf(request.parts).filter((part): part is ArkCopyPart =>
      (ARK_COPY_PARTS as readonly unknown[]).includes(part),
    ),
    modsMode: request.modsMode === "replace" ? "replace" : "add",
  };
}

// « Copier vers d'autres serveurs » : copie ponctuelle des mods et réglages
// d'un serveur ARK. L'aperçu ne renvoie que des noms, jamais de valeur.
export function registerArkCopyHandlers(ctx: IpcContext): void {
  ipcMain.handle("ark:copy:preview", (_, request: unknown): ArkCopyPreview[] =>
    previewCopy(ctx, checkedRequest(ctx, request)),
  );

  ipcMain.handle("ark:copy:apply", (_, request: unknown): ArkCopyResult[] =>
    applyCopy(ctx, checkedRequest(ctx, request)),
  );
}
