import type { IpcContext } from "../../ipc/context";
import { lt, managerLine } from "../../i18n/logStrings";
import { serverApiLauncher, summarizeServerApi } from "./serverApi";
import { findServerApiLog, readServerApiLog } from "./serverApiLog";

const POLL_MS = 5 * 1000;
// Les plugins se chargent à `UGameEngine::Init`, quelques secondes après le
// lancement (vérifié) : 5 min couvrent un premier démarrage avec des mods.
const TIMEOUT_MS = 5 * 60 * 1000;

/**
 * Lancé par ServerAPI : une ligne `[Manager]` avec les plugins chargés et
 * en échec, dès que son log (écrit après ce démarrage) dit « Loaded all
 * plugins ». Abandonné si le serveur s'arrête ou est relancé entre-temps.
 */
export async function reportServerApiPlugins(
  ctx: IpcContext,
  serverId: string,
): Promise<void> {
  const serverPath = ctx.getServerPath(serverId);
  if (!serverApiLauncher(serverPath, ctx.getArkConfig(serverId))) return;
  const manager = ctx.serverManagers.getOrCreate(serverId);
  const pid = manager.getPid();
  const startedAt = manager.getStartup()?.startedAt ?? Date.now();
  const deadline = Date.now() + TIMEOUT_MS;
  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    if (manager.getStatus() !== "running" || manager.getPid() !== pid) return;
    // Le premier créé après ce démarrage, pas le plus récent (voir
    // findServerApiLog).
    const found = findServerApiLog(serverPath, startedAt);
    if (!found) continue;
    const log = readServerApiLog(found.path);
    if (!log?.done) continue;
    const { loaded, failed } = summarizeServerApi(serverPath, log);
    manager.log(
      managerLine(lt().serverApiPlugins(log.apiVersion, loaded, failed)),
    );
    return;
  }
  manager.log(managerLine(lt().serverApiNoReport));
}
