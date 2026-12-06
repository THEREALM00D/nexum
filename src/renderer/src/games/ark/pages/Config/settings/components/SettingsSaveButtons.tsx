import { Button } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import { useTranslation } from "react-i18next";
import { useArkSettingsDraft } from "../ArkSettingsContext";

/**
 * Annuler et « Enregistrer (N) » du brouillon partagé : les mêmes dans
 * Essentiels et Réglages de jeu, avec le nombre de toutes les modifications.
 */
export default function SettingsSaveButtons() {
  const { t } = useTranslation();
  const settings = useArkSettingsDraft();
  const disabled = settings.locked || settings.saving;

  return (
    <>
      {settings.changeCount > 0 && (
        <Button onClick={settings.discard} disabled={settings.saving}>
          {t("arkSettingsUi.discard")}
        </Button>
      )}
      <Button
        variant="contained"
        startIcon={<SaveIcon />}
        disabled={disabled || settings.changeCount === 0}
        onClick={() => void settings.save()}
      >
        {settings.changeCount > 0
          ? t("arkSettingsUi.saveCount", { count: settings.changeCount })
          : t("arkSettingsUi.save")}
      </Button>
    </>
  );
}
