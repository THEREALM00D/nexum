import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { BackupEntry } from "@shared/types";
import { MAX_BACKUP_NOTE_LENGTH } from "@shared/backupNote";
import { formatDate } from "../../utils/format";

interface Props {
  /** Sauvegarde à verrouiller ou déjà verrouillée ; null = dialogue fermé. */
  entry: BackupEntry | null;
  onClose: () => void;
  onSave: (entry: BackupEntry, locked: boolean, note: string) => void;
}

/**
 * Verrouiller une sauvegarde avec une note facultative, ou, déjà verrouillée,
 * modifier sa note ou la déverrouiller (la note disparaît avec le verrou).
 */
export default function BackupLockDialog({ entry, onClose, onSave }: Props) {
  const { t, i18n } = useTranslation();
  // Dernière sauvegarde ouverte, gardée pendant l'animation de fermeture
  // (`entry` passe à null au clic) : sinon titre, texte et boutons
  // changeaient sous les yeux. Note reprise dès le rendu de l'ouverture
  // (pas dans un effet, qui montrait d'abord la note précédente).
  const [shown, setShown] = useState(entry);
  const [note, setNote] = useState(entry?.note ?? "");
  if (entry && entry !== shown) {
    setShown(entry);
    setNote(entry.note);
  }
  const locked = shown?.locked ?? false;

  const save = () => {
    if (entry) onSave(entry, true, note);
  };

  return (
    <Dialog open={entry !== null} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>
        {t(locked ? "backup.lockDialog.editTitle" : "backup.lockDialog.title")}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
          {t("backup.lockDialog.text", {
            date: shown
              ? formatDate(shown.createdAt, i18n.resolvedLanguage ?? "fr")
              : "",
          })}
        </Typography>
        <TextField
          autoFocus
          fullWidth
          size="small"
          label={t("backup.lockDialog.note")}
          placeholder={t("backup.lockDialog.notePlaceholder")}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") save();
          }}
          slotProps={{ htmlInput: { maxLength: MAX_BACKUP_NOTE_LENGTH } }}
        />
      </DialogContent>
      <DialogActions>
        {locked && shown && (
          <Button onClick={() => onSave(shown, false, "")} sx={{ mr: "auto" }}>
            {t("backup.lockDialog.unlock")}
          </Button>
        )}
        <Button onClick={onClose}>{t("backup.lockDialog.cancel")}</Button>
        <Button variant="contained" onClick={save}>
          {t(locked ? "backup.lockDialog.save" : "backup.lockDialog.lock")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
