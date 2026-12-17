import type { TFunction } from "i18next";
import type { SelectOption } from "./types";

/** Libellé affiché d'une option : brut (`label`) ou traduit (`labelKey`). */
export function optionLabel(t: TFunction, option: SelectOption): string {
  if (option.label !== undefined) return option.label;
  return option.labelKey ? t(option.labelKey) : option.value;
}
