import type {
  ArkLaunchConfig,
  ArkSettingChange,
} from "../../../../shared/types";
import {
  ARK_LAUNCH_FIELDS,
  ARK_LAUNCH_FIELD_DEFAULTS,
  launchFieldId,
  launchFieldOf,
  type ArkLaunchField,
} from "../../../../shared/arkSettings/essentials";
import { AppError } from "../../../utils/appError";
import { validateArkLaunch } from "../launchConfig";

type LaunchPatch = Partial<Pick<ArkLaunchConfig, ArkLaunchField>>;

/**
 * Joueurs max et ports, sous leur identifiant `nexum:<champ>` (onglet
 * Essentiels). Valeur par défaut du serveur : absente, comme un réglage
 * non écrit (champ vide avec le défaut en indication, pas de ↺).
 */
export function launchFieldValues(
  launch: ArkLaunchConfig,
): Record<string, string> {
  return Object.fromEntries(
    ARK_LAUNCH_FIELDS.filter(
      (field) => launch[field] !== ARK_LAUNCH_FIELD_DEFAULTS[field],
    ).map((field) => [launchFieldId(field), String(launch[field])]),
  );
}

/**
 * Sépare les changements des champs de lancement de ceux du catalogue et
 * les valide avec toute la config (ports distincts, bornes) **avant**
 * d'écrire quoi que ce soit : `null` = valeur par défaut du serveur.
 */
export function splitLaunchChanges(
  changes: ArkSettingChange[],
  current: ArkLaunchConfig,
): { patch: LaunchPatch; rest: ArkSettingChange[] } {
  const patch: LaunchPatch = {};
  const rest: ArkSettingChange[] = [];
  for (const change of changes) {
    const field =
      typeof change?.id === "string" ? launchFieldOf(change.id) : null;
    if (!field) {
      rest.push(change);
      continue;
    }
    const value =
      change.value === null
        ? ARK_LAUNCH_FIELD_DEFAULTS[field]
        : Number(change.value);
    if (!Number.isInteger(value)) {
      throw new AppError("ARK_SETTING_INVALID", {
        key: field,
        value: String(change.value),
      });
    }
    patch[field] = value;
  }
  if (Object.keys(patch).length > 0) {
    const invalid = validateArkLaunch({ ...current, ...patch });
    if (invalid) throw new Error(invalid);
  }
  return { patch, rest };
}
