import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { useTranslation } from "react-i18next";

interface Props {
  open: boolean;
  /** Ce qui a été modifié (nom du fichier). Sans : la page en cours. */
  name?: string;
  saveLabel?: string;
  /** Enregistrement en cours, ou impossible (contenu invalide). */
  saveDisabled?: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
  /** Sans : pas de bouton Enregistrer (changement de page, `UnsavedChangesContext`). */
  onSave?: () => void;
}

/**
 * Confirmation avant de perdre une saisie : fermer un éditeur de fichier, ou
 * quitter une page (`context/UnsavedChangesContext.tsx`).
 */
export default function UnsavedChangesDialog({
  open,
  name,
  saveLabel,
  saveDisabled,
  onKeepEditing,
  onDiscard,
  onSave,
}: Props) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onClose={onKeepEditing}>
      <DialogTitle>{t("common.unsavedDialog.title")}</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {name === undefined
            ? t("common.unsavedDialog.leaveMessage")
            : t("common.unsavedDialog.message", { name })}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onKeepEditing}>
          {t("common.unsavedDialog.keepEditing")}
        </Button>
        <Button color="error" onClick={onDiscard}>
          {t("common.unsavedDialog.discard")}
        </Button>
        {onSave && (
          <Button variant="contained" disabled={saveDisabled} onClick={onSave}>
            {saveLabel}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
