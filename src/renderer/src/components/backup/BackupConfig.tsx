import { IconButton, Tooltip } from "@mui/material";
import LaunchIcon from "@mui/icons-material/Launch";
import { useTranslation } from "react-i18next";
import type { BackupConfig } from "@shared/types";
import { FIELD_ICON_BUTTON_SX } from "../../theme";
import FolderField from "../common/FolderField";
import SwitchField from "../common/SwitchField";
import BackupIntervalSelect from "./BackupIntervalSelect";
import BackupKeepField from "./BackupKeepField";
import BackupSettingsCard, { BackupFieldsRow } from "./BackupSettingsCard";

// 0 = pas de rotation. Pas de borne côté main : celle-ci évite une faute de
// frappe à six chiffres.
const KEEP_RANGE = { min: 0, max: 1000 };

interface Props {
  config: BackupConfig;
  /** Config pas encore lue : chaque champ en skeleton. */
  loading: boolean;
  /** Dossier choisi avec le bouton Parcourir, enregistré tout de suite. */
  onSelectDir: (folder: string) => void;
  onConfigChange: (patch: Partial<BackupConfig>) => void;
  /** Ce que contient une sauvegarde faite serveur lancé, propre au jeu. */
  autoNoteKey: string;
}

export default function BackupConfigPanel({
  config,
  loading,
  onSelectDir,
  onConfigChange,
  autoNoteKey,
}: Props) {
  const { t } = useTranslation();

  return (
    <BackupSettingsCard title={t("backup.config.title")} loading={loading}>
      <FolderField
        label={t("backup.config.dir")}
        value={config.backupDir}
        onChange={onSelectDir}
        readOnly
        installDirWarning
        actions={
          <Tooltip title={t("backup.config.dirOpen")}>
            <span>
              <IconButton
                disabled={!config.backupDir}
                onClick={() => window.api.shell.openPath(config.backupDir)}
                aria-label={t("backup.config.dirOpen")}
                sx={FIELD_ICON_BUTTON_SX}
              >
                <LaunchIcon />
              </IconButton>
            </span>
          </Tooltip>
        }
      />

      <BackupFieldsRow>
        <BackupIntervalSelect
          label={t("backup.config.auto")}
          value={config.backupIntervalMinutes}
          helper={t(autoNoteKey)}
          onChange={(backupIntervalMinutes) =>
            onConfigChange({ backupIntervalMinutes })
          }
        />
        <BackupKeepField
          label={t("backup.config.keep")}
          value={config.backupKeep}
          min={KEEP_RANGE.min}
          max={KEEP_RANGE.max}
          helper={t("backup.config.keepHelper")}
          onSave={(backupKeep) => onConfigChange({ backupKeep })}
        />
      </BackupFieldsRow>

      <SwitchField
        checked={config.backupBeforeUpdate}
        onChange={(backupBeforeUpdate) =>
          onConfigChange({ backupBeforeUpdate })
        }
        label={t("backup.config.beforeUpdate")}
        helper={t("backup.config.beforeUpdateHelper")}
      />
    </BackupSettingsCard>
  );
}
