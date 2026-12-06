import { useTranslation } from "react-i18next";
import type { ConfigBackupSettings as Settings } from "@shared/types";
import { CONFIG_KEEP_RANGE } from "@shared/configBackup";
import BackupIntervalSelect from "../BackupIntervalSelect";
import BackupKeepField from "../BackupKeepField";
import BackupSettingsCard from "../BackupSettingsCard";
import SwitchField from "../../common/SwitchField";
import { configFileLabel } from "./configFileLabel";

interface Props {
  settings: Settings;
  loading: boolean;
  /** Réglages illisibles : rien n'est modifiable. */
  disabled: boolean;
  /** Fichiers sauvegardés pour ce jeu, cités dans l'aide. */
  files: string[];
  onChange: (patch: Partial<Settings>) => void;
}

/** Carte Réglages de l'onglet Configuration. */
export default function ConfigBackupSettings({
  settings,
  loading,
  disabled,
  files,
  onChange,
}: Props) {
  const { t } = useTranslation();

  return (
    <BackupSettingsCard
      title={t("configBackup.settings.title")}
      loading={loading}
    >
      <BackupIntervalSelect
        label={t("configBackup.settings.interval")}
        value={settings.intervalMinutes}
        disabled={disabled}
        helper={
          files.length > 0
            ? t("configBackup.settings.intervalHelper", {
                files: files.map((file) => configFileLabel(t, file)).join(", "),
              })
            : t("configBackup.settings.intervalHelperNoFiles")
        }
        onChange={(intervalMinutes) => onChange({ intervalMinutes })}
      />
      <BackupKeepField
        label={t("configBackup.settings.keep")}
        value={settings.keep}
        min={CONFIG_KEEP_RANGE.min}
        max={CONFIG_KEEP_RANGE.max}
        disabled={disabled}
        helper={t("configBackup.settings.keepHelper", {
          min: CONFIG_KEEP_RANGE.min,
          max: CONFIG_KEEP_RANGE.max,
        })}
        onSave={(keep) => onChange({ keep })}
      />
      <SwitchField
        checked={settings.beforeSave}
        disabled={disabled}
        onChange={(beforeSave) => onChange({ beforeSave })}
        label={t("configBackup.settings.beforeSave")}
        helper={t("configBackup.settings.beforeSaveHelper")}
      />
      <SwitchField
        checked={settings.beforeStart}
        disabled={disabled}
        onChange={(beforeStart) => onChange({ beforeStart })}
        label={t("configBackup.settings.beforeStart")}
        helper={t("configBackup.settings.beforeStartHelper")}
      />
    </BackupSettingsCard>
  );
}
