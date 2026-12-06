import { Box, Stack, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";

interface Props {
  /** Date de la copie, déjà formatée. */
  date: string;
}

/**
 * Sens de la comparaison, au-dessus du bloc (DiffView) : en rouge la copie
 * (avant), en vert les fichiers d'aujourd'hui. Sans ces étiquettes, le rouge
 * et le vert se lisaient à l'envers.
 */
export default function DiffLegend({ date }: Props) {
  const { t } = useTranslation();
  const theme = useTheme();
  const tag = (color: string, text: string) => (
    <Box
      sx={{
        px: 1,
        py: 0.25,
        borderRadius: 1,
        bgcolor: alpha(color, 0.12),
      }}
    >
      <Typography variant="caption" sx={{ color: "inherit" }}>
        {text}
      </Typography>
    </Box>
  );

  return (
    <Stack direction="row" useFlexGap sx={{ gap: 1, flexWrap: "wrap" }}>
      <Box sx={{ color: "error.light" }}>
        {tag(theme.palette.error.main, t("configBackup.diff.before", { date }))}
      </Box>
      <Box sx={{ color: "success.main" }}>
        {tag(theme.palette.success.main, t("configBackup.diff.after"))}
      </Box>
    </Stack>
  );
}
