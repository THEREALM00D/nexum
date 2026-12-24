import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { useTranslation } from "react-i18next";
import { FONT_MONO } from "../../../../../theme";
import type { ShareModpackState } from "../hooks/useShareModpack";

/**
 * Code de profil r2modman/Gale à donner aux joueurs pour qu'ils aient
 * exactement les mêmes mods (la plupart doivent aussi être installés côté
 * client). État dans `useShareModpack`.
 */
export default function ShareModpackDialog({
  open,
  loading,
  result,
  copy,
  close,
}: ShareModpackState) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onClose={close} maxWidth="sm" fullWidth>
      <DialogTitle>{t("valheimMods.share.title")}</DialogTitle>
      <DialogContent>
        {loading || !result ? (
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: "center", py: 2 }}
          >
            <CircularProgress size={20} />
            <Typography variant="body2">
              {t("valheimMods.share.creating")}
            </Typography>
          </Stack>
        ) : (
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              value={result.code}
              label={t("valheimMods.share.codeLabel")}
              fullWidth
              slotProps={{
                input: { readOnly: true, sx: { fontFamily: FONT_MONO } },
              }}
            />
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("valheimMods.share.howTo", { count: result.modCount })}
            </Typography>
            {result.includesHexium && (
              <Alert severity="warning">
                {t("valheimMods.share.hexiumWarning")}
              </Alert>
            )}
            {result.skippedManual > 0 && (
              <Alert severity="info">
                {t("valheimMods.share.skippedManual", {
                  count: result.skippedManual,
                })}
              </Alert>
            )}
            {result.skippedPrerelease > 0 && (
              <Alert severity="info">
                {t("valheimMods.share.skippedPrerelease", {
                  count: result.skippedPrerelease,
                })}
              </Alert>
            )}
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {t("valheimMods.share.expiry")}
            </Typography>
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>{t("valheimMods.share.close")}</Button>
        <Button
          variant="contained"
          startIcon={<ContentCopyIcon />}
          onClick={copy}
          disabled={!result}
        >
          {t("valheimMods.share.copy")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
