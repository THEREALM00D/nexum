import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import {
  ARK_LAUNCH_FIELDS,
  essentialFieldDef,
  essentialFieldId,
  type ArkEssentialField,
} from "@shared/arkSettings/essentials";
import type { ArkUnknownSetting } from "@shared/types";
import {
  ARK_SETTINGS,
  ARK_SETTING_GROUPS,
  GAME_SECTION,
  GUS_SECTION,
  arkSettingId,
  type ArkSettingDef,
  type ArkSettingFile,
} from "@shared/arkSettings";

/** Thème du catalogue, « other » (clés inconnues du jeu) ou section de mod. */
export type SettingsGroupId =
  (typeof ARK_SETTING_GROUPS)[number] | "other" | `mod:${string}`;

const GAME_SECTIONS = [GUS_SECTION, GAME_SECTION].map((section) =>
  section.toLowerCase(),
);
/** Groupe d'un réglage inconnu : section du jeu, ou un groupe par section de mod. */
const unknownGroup = (setting: ArkUnknownSetting): SettingsGroupId =>
  GAME_SECTIONS.includes(setting.section.toLowerCase())
    ? "other"
    : `mod:${setting.file}:${setting.section}`;

/** Filtre de l'onglet : tous les réglages, ou ceux d'un fichier. */
export type SettingsFileFilter = "all" | ArkSettingFile;

export interface SettingItem {
  id: string;
  /** Où le réglage est écrit (filtre par fichier, nom sur la ligne). */
  file: ArkSettingFile;
  /** Réglage du catalogue ; null pour un réglage inconnu (« Autres réglages »). */
  def: ArkSettingDef | null;
  key: string;
  label: string;
  description: string;
}

/** Ligne d'un réglage du catalogue (Réglages de jeu, Essentiels). */
export function catalogSettingItem(
  definition: ArkSettingDef,
  t: TFunction,
): SettingItem {
  return {
    id: arkSettingId(definition),
    file: definition.file,
    def: definition,
    key: definition.key,
    label: t(`arkSettings.${definition.key}.label`, {
      defaultValue: definition.key,
    }),
    description: t(`arkSettings.${definition.key}.description`, {
      defaultValue: "",
    }),
  };
}

// Nom sur la ligne de commande ou dans l'INI : la recherche trouve
// « WinLiveMaxPlayers ».
const FIELD_KEYS: Partial<Record<ArkEssentialField, string>> = {
  maxPlayers: "WinLiveMaxPlayers",
  port: "Port",
  queryPort: "QueryPort",
  rconPort: "RCONPort",
  saveDirectory: "AltSaveDirectoryName",
  battlEye: "NoBattlEye",
};

/** Champ hors catalogue de l'onglet Essentiels (config de Nexum, INI). */
export function essentialFieldItem(
  field: ArkEssentialField,
  t: TFunction,
): SettingItem {
  const definition = essentialFieldDef(field);
  return {
    id: essentialFieldId(field),
    file: definition.file,
    def: definition,
    key: FIELD_KEYS[field] ?? field,
    label: t(`arkConfig.fields.${field}.label`),
    description: t(`arkConfig.fields.${field}.description`),
  };
}

const normalize = (text: string) => text.toLowerCase().replace(/[\s_-]+/g, "");

/**
 * Réglages par groupe, filtrés par la recherche (libellé, description ou
 * clé, tous les mots). Une recherche déplie les groupes qui ont des résultats.
 */
export function useSettingsGroups(unknown: ArkUnknownSetting[]) {
  const { t, i18n } = useTranslation();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [expanded, setExpanded] = useState<Set<SettingsGroupId>>(new Set());
  const [fileFilter, setFileFilter] = useState<SettingsFileFilter>("all");

  const items = useMemo(() => {
    const byGroup = new Map<SettingsGroupId, SettingItem[]>();
    const add = (group: SettingsGroupId, item: SettingItem) =>
      byGroup.set(group, [...(byGroup.get(group) ?? []), item]);
    for (const field of ARK_LAUNCH_FIELDS)
      add("launch", essentialFieldItem(field, t));
    for (const definition of ARK_SETTINGS)
      add(definition.group, catalogSettingItem(definition, t));
    for (const setting of unknown) {
      add(unknownGroup(setting), {
        id: setting.id,
        file: setting.file,
        def: null,
        key: setting.key,
        label: setting.key,
        // Section dans la description : la recherche trouve « Shiny ».
        description: `${t(`arkSettingsUi.sources.${setting.file}`)} [${setting.section}]`,
      });
    }
    return byGroup;
    // La langue change les libellés.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unknown, t, i18n.language]);

  const groups = useMemo(() => {
    const words = normalize(deferredSearch).length
      ? deferredSearch.toLowerCase().split(/\s+/).filter(Boolean).map(normalize)
      : [];
    // Sections de mods après les thèmes du jeu, dans l'ordre des fichiers.
    const modGroups = [...items.keys()].filter((group) =>
      group.startsWith("mod:"),
    );
    return [...ARK_SETTING_GROUPS, "other" as const, ...modGroups]
      .map((group) => ({
        group,
        items: (items.get(group) ?? []).filter((item) => {
          if (fileFilter !== "all" && item.file !== fileFilter) return false;
          if (words.length === 0) return true;
          const haystack = normalize(
            `${item.label} ${item.description} ${item.key}`,
          );
          return words.every((word) => haystack.includes(word));
        }),
      }))
      .filter((entry) => entry.items.length > 0);
  }, [items, deferredSearch, fileFilter]);
  const searching = normalize(deferredSearch).length > 0;

  // Stable (en-têtes en memo) ; pendant une recherche, les groupes sont
  // dépliés d'office : un clic ne change pas en douce l'état retrouvé après.
  const toggle = useCallback(
    (group: SettingsGroupId) => {
      if (searching) return;
      setExpanded((current) => {
        const next = new Set(current);
        if (next.has(group)) next.delete(group);
        else next.add(group);
        return next;
      });
    },
    [searching],
  );

  return {
    search,
    setSearch,
    searching,
    fileFilter,
    setFileFilter,
    groups,
    isExpanded: (group: SettingsGroupId) => searching || expanded.has(group),
    toggle,
  };
}
