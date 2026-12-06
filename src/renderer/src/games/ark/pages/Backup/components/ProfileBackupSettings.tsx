import { useTranslation } from "react-i18next";
import type { ArkProfileBackupConfig } from "@shared/types";
import { PROFILE_KEEP_RANGE } from "@shared/arkProfiles";
import BackupIntervalSelect from "../../../../../components/backup/BackupIntervalSelect";
import BackupKeepField from "../../../../../components/backup/BackupKeepField";
import BackupSettingsCard from "../../../../../components/backup/BackupSettingsCard";
import SwitchField from "../../../../../components/common/SwitchField";

interface Props {
  config: ArkProfileBackupConfig;
  loading: boolean;
  /** Réglages illisibles : rien n'est modifiable. */
  disabled: boolean;
  onChange: (patch: Partial<ArkProfileBackupConfig>) => void;
}

/** Carte Réglages de l'onglet Profils des joueurs. */
export default function ProfileBackupSettings({
  config,
  loading,
  disabled,
  onChange,
}: Props) {
  const { t } = useTranslation();

  return (
    <BackupSettingsCard
      title={t("arkBackup.profiles.settings.title")}
      loading={loading}
    >
      <BackupIntervalSelect
        label={t("arkBackup.profiles.settings.interval")}
        value={config.intervalMinutes}
        disabled={disabled}
        helper={t("arkBackup.profiles.settings.intervalHelper")}
        onChange={(intervalMinutes) => onChange({ intervalMinutes })}
      />
      <BackupKeepField
        label={t("arkBackup.profiles.settings.keep")}
        value={config.keep}
        min={PROFILE_KEEP_RANGE.min}
        max={PROFILE_KEEP_RANGE.max}
        disabled={disabled}
        helper={t("arkBackup.profiles.settings.keepHelper", {
          min: PROFILE_KEEP_RANGE.min,
          max: PROFILE_KEEP_RANGE.max,
        })}
        onSave={(keep) => onChange({ keep })}
      />
      <SwitchField
        checked={config.announce}
        disabled={disabled}
        onChange={(announce) => onChange({ announce })}
        label={t("arkBackup.profiles.settings.announce")}
        helper={t("arkBackup.profiles.settings.announceHelper")}
      />
    </BackupSettingsCard>
  );
}
