import { useEffect, useState } from "react";

// L'historique est mis à jour par le main toutes les 30 s
// (PlayerHistoryTracker) : inutile de le relire plus souvent.
const POLL_MS = 15_000;

/**
 * Joueurs en ligne du serveur actif d'après l'historique des joueurs, null
 * tant que `tracked` est faux (serveur arrêté, RCON désactivé).
 */
export function useOnlinePlayers(tracked: boolean): number | null {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!tracked) {
      setCount(null);
      return;
    }
    let cancelled = false;
    const refresh = () =>
      window.api.players
        .getHistory()
        .then((entries) => {
          if (!cancelled) {
            setCount(entries.filter((entry) => entry.online).length);
          }
        })
        .catch(() => {});
    refresh();
    const timer = setInterval(refresh, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [tracked]);

  return tracked ? count : null;
}
