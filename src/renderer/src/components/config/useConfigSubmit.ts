import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNotification } from "../../context/NotificationContext";
import { appErrorMessage } from "../../utils/appErrorMessage";
import { launchArgumentsInvalid } from "./launchArgumentsInvalid";
import type { ConfigSettings, FieldGroup } from "./types";

const SAVE_FLASH_MS = 2000;

/**
 * Enregistrement de `ConfigPage` : refusé tant qu'une carte d'arguments est
 * en erreur, échec notifié, « Enregistré » affiché 2 s. Vrai si enregistré.
 */
export function useConfigSubmit(
  fieldGroups: FieldGroup[],
  writeConfig: (
    settings: ConfigSettings,
  ) => Promise<{ success: boolean; error?: string }>,
) {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const [saved, setSaved] = useState(false);

  const submit = async (settings: ConfigSettings): Promise<boolean> => {
    if (launchArgumentsInvalid(fieldGroups, settings)) {
      notify(t("launchArgs.errors.save"), "error");
      return false;
    }
    try {
      const result = await writeConfig(settings);
      if (!result.success) {
        notify(
          appErrorMessage(t, result.error, t("config.unknownError")),
          "error",
        );
        return false;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), SAVE_FLASH_MS);
      return true;
    } catch (error) {
      notify(appErrorMessage(t, (error as Error).message), "error");
      return false;
    }
  };

  return { saved, submit };
}
