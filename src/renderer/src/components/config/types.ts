import type { GameType } from "@shared/types";

export type ConfigSettings = Record<string, string | number | boolean>;

export interface SelectOption {
  value: string;
  labelKey: string;
}

export interface FieldDef {
  key: string;
  /** `launchArguments` : carte des arguments, valeur en JSON (`launchArgumentsToJson`). */
  type: "text" | "number" | "boolean" | "select" | "launchArguments";
  /** Jeu de la carte des arguments (ses arguments connus). */
  gameType?: GameType;
  options?: SelectOption[];
  /** Champ sans lequel le serveur ne démarre pas : astérisque + erreur si vide. */
  required?: boolean;
  /** Bornes d'un champ nombre (flèches du champ, pas de blocage de la saisie). */
  min?: number;
  max?: number;
  step?: number;
}

export interface FieldGroup {
  labelKey: string;
  fields: FieldDef[];
}
