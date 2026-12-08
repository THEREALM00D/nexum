import { hasLaunchArgumentErrors } from "@shared/launchArguments";
import { launchArgumentsFromJson } from "@shared/launchArgumentsConvert";
import type { ConfigSettings, FieldGroup } from "./types";

/** Une carte d'arguments a une valeur en erreur : l'enregistrement attend. */
export function launchArgumentsInvalid(
  fieldGroups: FieldGroup[],
  settings: ConfigSettings,
): boolean {
  return fieldGroups
    .flatMap((group) => group.fields)
    .some(
      (field) =>
        field.type === "launchArguments" &&
        field.gameType !== undefined &&
        hasLaunchArgumentErrors(
          field.gameType,
          launchArgumentsFromJson(String(settings[field.key] ?? "")),
        ),
    );
}
