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
  /** Ce qui a été modifié (nom du fichier). */
  name: string;
  saveLabel: string;
  /** Enregistrement en cours, ou impossible (contenu invalide). */
  saveDisabled: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
  onSave: () => void;
}

/** Confirmation avant de fermer un éditeur de fichier en perdant une saisie. */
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
          {t("common.unsavedDialog.message", { name })}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onKeepEditing}>
          {t("common.unsavedDialog.keepEditing")}
        </Button>
        <Button color="error" onClick={onDiscard}>
          {t("common.unsavedDialog.discard")}
        </Button>
        <Button variant="contained" disabled={saveDisabled} onClick={onSave}>
          {saveLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
