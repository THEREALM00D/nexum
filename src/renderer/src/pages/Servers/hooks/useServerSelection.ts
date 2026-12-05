import { useEffect, useState } from "react";
import type { GameType, Server } from "@shared/types";

/**
 * Serveurs cochés dans la grille. Seuls ceux affichés par le filtre comptent,
 * et changer de filtre décoche tout : une sélection cachée ne doit pas revenir
 * viser des serveurs quand on retire le filtre. Elle reste après une action.
 */
export function useServerSelection(shown: Server[], games: GameType[]) {
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const selected = shown.filter((server) => checkedIds.has(server.id));
  // Case de l'en-tête : sans les masqués. Une action vise les masqués cochés
  // sans demander, ils doivent donc avoir été cochés un par un.
  const selectable = shown.filter((server) => !server.hidden);
  const filterKey = games.join(",");

  useEffect(() => {
    setCheckedIds(new Set());
  }, [filterKey]);

  const toggle = (serverId: string) =>
    setCheckedIds((previous) => {
      const next = new Set(previous);
      if (next.has(serverId)) next.delete(serverId);
      else next.add(serverId);
      return next;
    });

  /** Case de l'en-tête : décoche tout s'il y a une sélection, sinon coche tout. */
  const toggleAll = () =>
    setCheckedIds(
      selected.length > 0
        ? new Set()
        : new Set(selectable.map((server) => server.id)),
    );

  return {
    selected,
    isSelected: (serverId: string) => checkedIds.has(serverId),
    allSelected:
      selectable.length > 0 &&
      selectable.every((server) => checkedIds.has(server.id)),
    /** Rien à cocher d'un coup (que des masqués) ni à décocher. */
    toggleAllDisabled: selectable.length === 0 && selected.length === 0,
    toggle,
    toggleAll,
  };
}

export type ServerSelection = ReturnType<typeof useServerSelection>;
