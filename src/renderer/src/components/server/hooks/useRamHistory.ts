import { useEffect, useState } from "react";
import type { RamHistory, ServerStatus } from "@shared/types";

/**
 * RAM du serveur depuis son démarrage, relue à chaque lecture du main (une
 * par minute) et à chaque changement de statut. `undefined` : pas encore
 * chargée ; null : serveur jamais mesuré.
 */
export function useRamHistory(
  serverId: string | null,
  status: ServerStatus,
): RamHistory | null | undefined {
  const [loaded, setLoaded] = useState<{
    serverId: string;
    history: RamHistory | null;
  } | null>(null);

  useEffect(() => {
    if (!serverId) return;
    // Réponse arrivée après un changement de serveur ou de statut : ignorée.
    let current = true;
    const load = () => {
      window.api.monitor
        .getRamHistory(serverId)
        .then((history) => {
          if (current) setLoaded({ serverId, history });
        })
        .catch(() => {
          if (current) setLoaded({ serverId, history: null });
        });
    };
    load();
    const unsubscribe = window.api.monitor.onRamReading(load);
    return () => {
      current = false;
      unsubscribe();
    };
  }, [serverId, status]);

  if (!serverId) return null;
  return loaded?.serverId === serverId ? loaded.history : undefined;
}
