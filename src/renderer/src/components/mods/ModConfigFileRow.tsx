import type { ReactNode } from "react";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { formatDate } from "../../utils/format";
import { useFormatSize } from "../../hooks/useFormatSize";
import { FONT_MONO } from "../../theme";

interface Props {
  name: string;
  size: number;
  mtime: number;
  locale: string;
  editLabel: string;
  onOpen: () => void;
  /** Sous le nom (paramètres trouvés par la recherche). */
  children?: ReactNode;
}

/** Ligne d'un fichier de réglages de mod : nom, taille, date, Éditer. */
export default function ModConfigFileRow({
  name,
  size,
  mtime,
  locale,
  editLabel,
  onOpen,
  children,
}: Props) {
  const formatSize = useFormatSize();
  return (
    <Box
      onClick={onOpen}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        py: 1,
        px: 1,
        borderRadius: 1,
        cursor: "pointer",
        "&:hover": { bgcolor: "action.hover" },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontFamily: FONT_MONO }} noWrap>
          {name}
        </Typography>
        {children}
      </Box>
      <Typography variant="caption" sx={{ color: "text.secondary" }}>
        {formatSize(size)}
      </Typography>
      <Typography
        variant="caption"
        sx={{
          color: "text.secondary",
          minWidth: 120,
          textAlign: "right",
        }}
      >
        {formatDate(mtime, locale)}
      </Typography>
      {/* Pas d'onClick : le clic remonte jusqu'à la ligne (une seule ouverture) */}
      <Tooltip title={editLabel}>
        <IconButton size="small" aria-label={`${editLabel} ${name}`}>
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
