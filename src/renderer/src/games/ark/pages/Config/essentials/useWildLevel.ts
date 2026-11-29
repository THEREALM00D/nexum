import { useCallback } from "react";
import {
  WILD_LEVEL_IDS,
  maxWildLevel,
  overrideForLevel,
} from "@shared/arkSettings/essentials";
import type { useArkSettings } from "../settings/hooks/useArkSettings";

/**
 * « Niveau max des créatures sauvages » : un champ calculé sur
 * `DifficultyOffset` et `OverrideOfficialDifficulty`, écrit dans le même
 * brouillon que Réglages de jeu (où les deux clés restent visibles).
 */
export function useWildLevel(settings: ReturnType<typeof useArkSettings>) {
  const { setValue } = settings;
  const offset = settings.valueOf(WILD_LEVEL_IDS.offset);
  const override = settings.valueOf(WILD_LEVEL_IDS.override);
  const level = maxWildLevel(offset, override);

  // Niveau saisi → Override = niveau / 30 et DifficultyOffset = 1. Vide ou
  // « revenir au défaut » : les deux clés reviennent à la valeur du jeu.
  const onChange = useCallback(
    (_id: string, value: string | null) => {
      if (value === null || value.trim() === "") {
        setValue(WILD_LEVEL_IDS.override, null);
        setValue(WILD_LEVEL_IDS.offset, null);
        return;
      }
      const typed = Number(value);
      if (!Number.isInteger(typed) || typed <= 0) return;
      setValue(WILD_LEVEL_IDS.override, overrideForLevel(typed));
      setValue(WILD_LEVEL_IDS.offset, "1");
    },
    [setValue],
  );

  return {
    value: level === null ? "" : String(level),
    written:
      settings.isWritten(WILD_LEVEL_IDS.override) ||
      settings.isWritten(WILD_LEVEL_IDS.offset),
    edited:
      settings.isEdited(WILD_LEVEL_IDS.override) ||
      settings.isEdited(WILD_LEVEL_IDS.offset),
    onChange,
  };
}
