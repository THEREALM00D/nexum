import { useEffect, useRef } from "react";
import { Box } from "@mui/material";
import { GroupedVirtuoso, type GroupedVirtuosoHandle } from "react-virtuoso";
import type { SettingItem, SettingsGroupId } from "../hooks/useSettingsGroups";
import SettingsGroupHeader from "./SettingsGroupHeader";
import CatalogSettingRow from "./CatalogSettingRow";

interface Props {
  groups: { group: SettingsGroupId; items: SettingItem[] }[];
  isExpanded: (group: SettingsGroupId) => boolean;
  onToggle: (group: SettingsGroupId) => void;
  /** Quand elle change (recherche, filtre), la liste revient en haut. */
  resetKey: string;
  /** Nom du fichier sur chaque ligne (vue « Tous »). */
  showSource: boolean;
}

/**
 * Réglages de jeu en liste virtualisée (~380 lignes, plus les sections de
 * mods) : seules les lignes visibles sont rendues, en-têtes de groupe
 * collants. Remplit la hauteur de son parent (ScrollPanel).
 */
export default function SettingsList({
  groups,
  isExpanded,
  onToggle,
  resetKey,
  showSource,
}: Props) {
  const listRef = useRef<GroupedVirtuosoHandle>(null);
  const visible = groups.map(({ group, items }) =>
    isExpanded(group) ? items : [],
  );
  const rows = visible.flat();

  useEffect(() => {
    listRef.current?.scrollToIndex({ index: 0 });
  }, [resetKey]);

  return (
    <GroupedVirtuoso
      ref={listRef}
      style={{ height: "100%" }}
      groupCounts={visible.map((items) => items.length)}
      increaseViewportBy={400}
      groupContent={(index) => (
        <SettingsGroupHeader
          group={groups[index].group}
          count={groups[index].items.length}
          expanded={isExpanded(groups[index].group)}
          onToggle={onToggle}
        />
      )}
      itemContent={(index) => (
        <Box sx={{ px: 2, borderBottom: 1, borderColor: "divider" }}>
          <CatalogSettingRow item={rows[index]} showSource={showSource} />
        </Box>
      )}
    />
  );
}
