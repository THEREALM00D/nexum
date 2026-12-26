import si from "systeminformation";
import type { Server } from "../../shared/types";
import type { IpcContext } from "../ipc/context";
import { sendToRenderer } from "../ipc/rendererEvents";
import type { ServerManager } from "../server/ServerManager";
import { processTreeStats } from "../servers/processMatch";
import { pruneRamHistory, recordRam } from "./ramHistory";
import { createRamLimitCheck } from "./ramWatch";

const TICK_MS = 60 * 1000;

/** RAM d'un serveur lancé ; `ramGb` null quand elle n'a pas pu être lue. */
export interface RamReading {
  server: Server;
  manager: ServerManager;
  ramGb: number | null;
}

/**
 * Lecture de la RAM des serveurs lancés, pour le graphe du Dashboard et la
 * limite de RAM. ⚠️ `si.processes()` passe par PowerShell (voir `CLAUDE.md`) :
 * une seule lecture par minute pour tous les serveurs, aucune quand rien ne
 * tourne. Continue fenêtre cachée, sinon le graphe aurait des trous.
 */
export function startRamSampler(ctx: IpcContext): void {
  const checkRamLimits = createRamLimitCheck(ctx);
  let busy = false;

  setInterval(async () => {
    if (busy) return;
    const servers = ctx.servers.list();
    pruneRamHistory(new Set(servers.map((server) => server.id)));
    const targets = servers.flatMap((server) => {
      const manager = ctx.serverManagers.getOrCreate(server.id);
      const pid = manager.getPid();
      const startup = manager.getStartup();
      if (!pid || !startup || manager.getStatus() !== "running") return [];
      return [{ server, manager, pid, startedAt: startup.startedAt }];
    });
    if (targets.length === 0) {
      checkRamLimits([]);
      return;
    }

    busy = true;
    try {
      // Liste des processus illisible : aucune mesure, nouvel essai à la
      // minute suivante.
      const list = await si
        .processes()
        .then((processes) => processes.list)
        .catch(() => []);
      const readings = targets.map(
        ({ server, manager, pid, startedAt }): RamReading => {
          const stats = processTreeStats(list, pid);
          // `memRss` en Ko
          const ramGb = stats ? stats.memRss / 1024 ** 2 : null;
          // Redémarré pendant la lecture : la mesure est celle d'avant.
          if (ramGb !== null && manager.getStartup()?.startedAt === startedAt)
            recordRam(server.id, startedAt, ramGb);
          return { server, manager, ramGb };
        },
      );
      sendToRenderer("monitor:ramReading", null);
      checkRamLimits(readings);
    } catch {
      // Une erreur ici ne doit pas arrêter les lectures suivantes.
    } finally {
      busy = false;
    }
  }, TICK_MS);
}
