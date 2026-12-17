import type { GameType } from "@shared/types";

export type ConfigSettings = Record<string, string | number | boolean>;

export interface SelectOption {
  value: string;
  /** Clé i18n du libellé. */
  labelKey?: string;
  /** Libellé tel quel (nom propre du jeu, non traduit), à la place de `labelKey`. */
  label?: string;
}

export interface FieldDef {
  key: string;
  /**
   * `launchArguments` : carte des arguments, valeur en JSON
   * (`launchArgumentsToJson`). `combo` : liste `options` qui accepte aussi
   * une valeur tapée (`ComboInput`).
   */
  type: "text" | "number" | "boolean" | "select" | "combo" | "launchArguments";
  /** Jeu de la carte des arguments (ses arguments connus). */
  gameType?: GameType;
  options?: SelectOption[];
  /** Champ sans lequel le serveur ne démarre pas : astérisque + erreur si vide. */
  required?: boolean;
  /** Bornes d'un champ nombre (flèches du champ, pas de blocage de la saisie). */
  min?: number;
  max?: number;
  step?: number;
  /** Champ texte sur plusieurs lignes (une valeur par ligne). */
  multiline?: boolean;
}

export interface FieldGroup {
  labelKey: string;
  fields: FieldDef[];
}
