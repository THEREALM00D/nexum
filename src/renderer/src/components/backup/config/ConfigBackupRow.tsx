import {
  Box,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import DifferenceIcon from "@mui/icons-material/Difference";
import RestoreIcon from "@mui/icons-material/Restore";
import DeleteIcon from "@mui/icons-material/Delete";
import { useTranslation } from "react-i18next";
import type { ConfigBackupEntry } from "@shared/types";
import { formatDate } from "../../../utils/format";
import { useFormatSize } from "../../../hooks/useFormatSize";
import { ROW_DELETE_ICON_SX } from "../../../theme";
import { configFileLabel } from "./configFileLabel";

interface Props {
  backup: ConfigBackupEntry;
  /** Serveur lancé ou action en cours : pas de restauration. */
  restoreDisabled: boolean;
  disabled: boolean;
  onDiff: () => void;
  onRestore: () => void;
  onDelete: () => void;
}

/** Une copie de la config : date, raison, fichiers modifiés, taille, actions. */
export default function ConfigBackupRow({
  backup,
  restoreDisabled,
  disabled,
  onDiff,
  onRestore,
  onDelete,
}: Props) {
  const { t, i18n } = useTranslation();
  const formatSize = useFormatSize();
  const reasonChip =
    backup.reason === "manual" || backup.reason === "interval"
      ? null
      : t(`configBackup.reasons.${backup.reason}`);
  const changed = (
    backup.changed.length > 0 ? backup.changed : backup.files
  ).map((file) => configFileLabel(t, file));
  const diffLabel = t("configBackup.list.diff");
  const restoreLabel = t("configBackup.list.restore");
  const deleteLabel = t("backup.list.deleteTooltip");

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, py: 0.75 }}>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {formatDate(backup.createdAt, i18n.resolvedLanguage ?? "fr")}
          </Typography>
          {reasonChip && (
            <Chip size="small" variant="outlined" label={reasonChip} />
          )}
        </Stack>
        {/* Liste tronquée : complète dans l'infobulle. */}
        <Tooltip title={changed.join(", ")} placement="bottom-start">
          <Typography
            variant="caption"
            sx={{ color: "text.secondary", display: "block" }}
            noWrap
          >
            {t("configBackup.list.detail", {
              files: changed.join(", "),
              size: formatSize(backup.size),
            })}
          </Typography>
        </Tooltip>
      </Box>
      <Tooltip title={diffLabel}>
        <IconButton size="small" aria-label={diffLabel} onClick={onDiff}>
          <DifferenceIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={restoreLabel}>
        <span>
          <IconButton
            size="small"
            color="primary"
            aria-label={restoreLabel}
            disabled={restoreDisabled || disabled}
            onClick={onRestore}
          >
            <RestoreIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title={deleteLabel}>
        <span>
          <IconButton
            size="small"
            aria-label={deleteLabel}
            disabled={disabled}
            onClick={onDelete}
            sx={ROW_DELETE_ICON_SX}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  );
}
