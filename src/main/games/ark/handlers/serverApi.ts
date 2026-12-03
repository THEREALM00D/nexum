import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import type { ArkServerApiInfo } from "../../../../shared/types";
import { readServerApi } from "../serverApi";

// ServerAPI d'un serveur (section des Essentiels) : null s'il n'est pas
// installé. Lecture seule, serveur lancé ou non.
export function registerArkServerApiHandlers(ctx: IpcContext): void {
  ipcMain.handle(
    "ark:serverApi",
    (_, serverId: string): ArkServerApiInfo | null =>
      typeof serverId === "string" && serverId
        ? readServerApi(ctx.getServerPath(serverId))
        : null,
  );
}
