import { useEffect, useId, useRef } from "react";
import { Button, Paper, Stack, Typography } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import { useTranslation } from "react-i18next";
import { useReserveBottomSpace } from "../../context/NotificationContext";

interface Props {
  /** Nombre de modifications ; 0 : la barre n'est pas affichée. */
  count: number;
  saveLabel: string;
  /** Enregistrement en cours : Annuler et Enregistrer désactivés. */
  saving?: boolean;
  /** Formulaire invalide : Enregistrer désactivé, `invalidText` affiché. */
  invalid?: boolean;
  invalidText?: string;
  onCancel: () => void;
  onSave: () => void;
}

// Repère stable quand la barre se ferme alors qu'elle avait le focus
// (Annuler ou Enregistrer au clavier) : le titre de la page.
function focusPageTitle() {
  const title = document.querySelector<HTMLElement>("main h1");
  if (!title) return;
  title.tabIndex = -1;
  title.style.outline = "none";
  title.focus();
}

/**
 * Barre collée en bas de la zone qui défile tant que des modifications ne
 * sont pas enregistrées : sur une longue page, Enregistrer reste à portée
 * et l'utilisateur voit qu'il reste quelque chose à enregistrer. À placer en
 * dernier enfant de la page (`FormPage`). Les notifications s'affichent
 * au-dessus tant qu'elle est là.
 */
export default function UnsavedChangesBar({
  count,
  saveLabel,
  saving = false,
  invalid = false,
  invalidText,
  onCancel,
  onSave,
}: Props) {
  const { t } = useTranslation();
  const labelId = useId();
  const visible = count > 0;
  const barRef = useRef<HTMLDivElement>(null);
  // Mémorisé au clic : à la fermeture, l'élément focalisé a déjà disparu
  // (et Chromium envoie un blur sans relatedTarget en le retirant).
  const returnFocus = useRef(false);
  const withFocusReturn = (action: () => void) => () => {
    returnFocus.current =
      barRef.current?.contains(document.activeElement) ?? false;
    action();
  };
  useReserveBottomSpace(visible);

  useEffect(() => {
    if (visible || !returnFocus.current) return;
    returnFocus.current = false;
    focusPageTitle();
  }, [visible]);

  if (!visible) return null;
  return (
    <Paper
      elevation={8}
      role="region"
      ref={barRef}
      aria-labelledby={labelId}
      sx={{
        position: "sticky",
        bottom: 16,
        zIndex: 2,
        px: 2,
        py: 1.25,
        border: 1,
        borderColor: "divider",
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 1.5,
      }}
    >
      {/* Annoncé à l'apparition de la barre et à chaque changement */}
      <Stack role="status" sx={{ flex: "1 1 auto", minWidth: 0 }}>
        <Typography id={labelId} variant="body2">
          {t("common.unsavedChanges", { count })}
        </Typography>
        {invalid && invalidText && (
          <Typography variant="caption" sx={{ color: "error.light" }}>
            {invalidText}
          </Typography>
        )}
      </Stack>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
        <Button onClick={withFocusReturn(onCancel)} disabled={saving}>
          {t("common.cancel")}
        </Button>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          disabled={invalid || saving}
          onClick={withFocusReturn(onSave)}
        >
          {saveLabel}
        </Button>
      </Stack>
    </Paper>
  );
}
