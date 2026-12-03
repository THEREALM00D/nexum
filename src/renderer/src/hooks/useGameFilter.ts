import { useEffect, useSyncExternalStore } from "react";
import type { GameType, Server } from "@shared/types";
import { GAMES } from "../games/registry";

// Jeux choisis dans le filtre de la page Serveurs, partagés avec le
// sélecteur de la Sidebar et mémorisés sur ce PC. Vide : tous les jeux.
const STORAGE_KEY = "servers.gameFilter";
const GAME_IDS = GAMES.map((game) => game.id);

function readStored(): GameType[] {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "[]",
    );
    return Array.isArray(stored)
      ? GAME_IDS.filter((id) => stored.includes(id))
      : [];
  } catch {
    // Stockage illisible ou bloqué : tous les jeux.
    return [];
  }
}

let selected = readStored();
const listeners = new Set<() => void>();

function setSelected(next: GameType[]): void {
  selected = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Pas mémorisé : le filtre vaut quand même jusqu'à la fermeture.
  }
  listeners.forEach((listener) => listener());
}

/** Un jeu ajouté (nouveau serveur) apparaît si un filtre est actif. */
export function showGameInFilter(game: GameType): void {
  if (selected.length > 0 && !selected.includes(game))
    setSelected([...selected, game]);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/**
 * Filtre par jeu. Seuls les jeux qui ont un serveur comptent : un jeu sans
 * serveur (supprimé depuis) sort du filtre au lieu de tout cacher.
 */
export function useGameFilter(servers: Server[]) {
  const stored = useSyncExternalStore(subscribe, () => selected);
  const present = GAME_IDS.filter((id) =>
    servers.some((server) => server.gameType === id),
  );
  const games = stored.filter((id) => present.includes(id));
  const active = games.length > 0;
  // Jeu qui n'a plus de serveur : oublié, sinon il revenait tout seul à la
  // création d'un serveur de ce jeu. Pas pendant le chargement (liste vide).
  const forgotten = servers.length > 0 && games.length !== stored.length;
  useEffect(() => {
    if (forgotten) setSelected(games);
  }, [forgotten, games]);
  return {
    /** Jeux qui ont au moins un serveur, dans l'ordre du registre. */
    present,
    games,
    active,
    matches: (server: Server) => !active || games.includes(server.gameType),
    toggle: (game: GameType) =>
      setSelected(
        games.includes(game)
          ? games.filter((id) => id !== game)
          : [...games, game],
      ),
    clear: () => setSelected([]),
  };
}
