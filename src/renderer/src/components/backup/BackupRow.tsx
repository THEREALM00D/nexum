import {
  Box,
  Chip,
  CircularProgress,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import DeleteIcon from "@mui/icons-material/Delete";
import { useTranslation } from "react-i18next";
import type { BackupEntry } from "@shared/types";
import { formatDate } from "../../utils/format";
import { useFormatSize } from "../../hooks/useFormatSize";
import { ROW_DELETE_ICON_SX } from "../../theme";

interface Props {
  entry: BackupEntry;
  /** Restauration de CETTE sauvegarde en cours. */
  restoring: boolean;
  /** Restauration impossible : serveur lancé ou autre restauration en cours. */
  restoreDisabled: boolean;
  onRestore: (entry: BackupEntry) => void;
  onDelete: (entry: BackupEntry) => void;
}

/** Une sauvegarde de la liste : date (nom en infobulle), taille, restaurer / supprimer. */
export default function BackupRow({
  entry,
  restoring,
  restoreDisabled,
  onRestore,
  onDelete,
}: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? "fr";
  const formatSize = useFormatSize();

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        py: 0.75,
      }}
    >
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: "center", minWidth: 0 }}
        >
          {/* Le nom du fichier ne dit rien de plus que la date : en infobulle */}
          <Tooltip title={entry.name} placement="bottom-start" describeChild>
            <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap>
              {formatDate(entry.createdAt, locale)}
            </Typography>
          </Tooltip>
          {entry.beforeUpdate && (
            <Chip
              size="small"
              variant="outlined"
              label={t("backup.list.beforeUpdate")}
            />
          )}
        </Stack>
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {formatSize(entry.size)}
        </Typography>
      </Box>
      <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
        <Tooltip title={t("backup.list.restoreTooltip")}>
          <span>
            <IconButton
              size="small"
              color="primary"
              disabled={restoreDisabled}
              onClick={() => onRestore(entry)}
              aria-label={t("backup.list.restoreTooltip")}
            >
              {restoring ? (
                <CircularProgress size={18} />
              ) : (
                <RestoreIcon fontSize="small" />
              )}
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title={t("backup.list.deleteTooltip")}>
          <IconButton
            size="small"
            sx={ROW_DELETE_ICON_SX}
            onClick={() => onDelete(entry)}
            aria-label={t("backup.list.deleteTooltip")}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
}
