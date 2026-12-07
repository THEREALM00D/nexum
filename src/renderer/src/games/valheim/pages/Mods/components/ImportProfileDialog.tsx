import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  TextField,
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import { useTranslation } from "react-i18next";
import { dialogService } from "../../../../../services/dialogService";
import { FONT_MONO } from "../../../../../theme";

interface Props {
  open: boolean;
  onClose: () => void;
  onImportCode: (code: string) => Promise<void>;
  onImportFile: (filePath: string) => Promise<void>;
}

/** « Importer un profil » r2modman / Gale : code collé ou fichier `.r2z`. */
export default function ImportProfileDialog({
  open,
  onClose,
  onImportCode,
  onImportFile,
}: Props) {
  const { t } = useTranslation();
  const [code, setCode] = useState("");

  const submit = async () => {
    if (!code.trim()) return;
    onClose();
    await onImportCode(code.trim());
    setCode("");
  };

  const importFromFile = async () => {
    const filePath = await dialogService.selectFile([
      { name: "Profil r2modman/Gale", extensions: ["r2z", "zip"] },
    ]);
    if (!filePath) return;
    onClose();
    await onImportFile(filePath);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{t("valheimMods.thunderstore.importProfile")}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          multiline
          rows={4}
          size="small"
          label={t("valheimMods.thunderstore.profileLabel")}
          helperText={t("valheimMods.thunderstore.profileHelper")}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          sx={{ mt: 1, fontFamily: FONT_MONO }}
        />
        <Divider sx={{ my: 2 }}>{t("common.or")}</Divider>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<UploadFileIcon />}
          onClick={importFromFile}
        >
          {t("valheimMods.thunderstore.importProfileFile")}
        </Button>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          {t("valheimMods.browse.filesDialog.close")}
        </Button>
        <Button variant="contained" disabled={!code.trim()} onClick={submit}>
          {t("valheimMods.thunderstore.install")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
