import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { FONT_MONO } from "../../theme";
import { useFormatSize } from "../../hooks/useFormatSize";
import LoadingSkeleton from "../common/LoadingSkeleton";

/** Une ligne de l'aperçu : ce qui part, son explication, sa taille en octets. */
export interface CleanupLineData {
  title: string;
  detail: string;
  size: number;
}

/** Textes propres au jeu (titre, explications). */
export interface CleanupTexts {
  title: string;
  /** Aperçu vide : rien à supprimer, et pourquoi. */
  nothing: string;
  /** Ce qui n'est pas touché. */
  safe: string;
  /** Serveur lancé : nettoyage impossible. */
  stopFirst: string;
}

interface Props {
  open: boolean;
  /** null : aperçu en cours de calcul. */
  lines: (CleanupLineData & { key: string })[] | null;
  /** Ligne réaliste affichée en skeleton pendant le calcul. */
  skeletonLine: CleanupLineData;
  texts: CleanupTexts;
  cleaning: boolean;
  canClean: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

function CleanupLine({ title, detail, size }: CleanupLineData) {
  const formatSize = useFormatSize();
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2">{title}</Typography>
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {detail}
        </Typography>
      </Stack>
      <Typography variant="body2" sx={{ fontFamily: FONT_MONO }}>
        {formatSize(size)}
      </Typography>
    </Stack>
  );
}

/** « Nettoyer le dossier des mods » des pages Mods : aperçu puis confirmation. */
export default function CleanupModsDialog({
  open,
  lines,
  skeletonLine,
  texts,
  cleaning,
  canClean,
  onClose,
  onConfirm,
}: Props) {
  const { t } = useTranslation();
  const formatSize = useFormatSize();
  const total = (lines ?? []).reduce((sum, line) => sum + line.size, 0);

  return (
    <Dialog
      open={open}
      onClose={cleaning ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>{texts.title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {!lines ? (
            // Ligne réelle en skeleton : même hauteur que le contenu final.
            <LoadingSkeleton loading fullWidth>
              <CleanupLine {...skeletonLine} />
            </LoadingSkeleton>
          ) : lines.length > 0 ? (
            lines.map(({ key, ...line }) => <CleanupLine key={key} {...line} />)
          ) : (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {texts.nothing}
            </Typography>
          )}
          <Alert severity="info">{texts.safe}</Alert>
          {!canClean && <Alert severity="warning">{texts.stopFirst}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={cleaning} color="inherit">
          {t("modBrowse.cleanup.cancel")}
        </Button>
        <Button
          variant="contained"
          color="error"
          disabled={!lines || total === 0 || !canClean || cleaning}
          startIcon={cleaning ? <CircularProgress size={14} /> : undefined}
          onClick={onConfirm}
        >
          <LoadingSkeleton loading={!lines} variant="text">
            <span>
              {t("modBrowse.cleanup.confirm", { size: formatSize(total) })}
            </span>
          </LoadingSkeleton>
        </Button>
      </DialogActions>
    </Dialog>
  );
}
