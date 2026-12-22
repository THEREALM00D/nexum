import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ArmaReforgerModSettings } from "@shared/types";
import { parseTemplate } from "../utils/modSettingsJson";
import ModSettingsErrorText from "./ModSettingsErrorText";

const PLACEHOLDER = `"missionHeader": {
  "m_ACE_Settings": { … }
}`;

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (template: ArmaReforgerModSettings) => void;
}

/** Colle un modèle copié de la doc d'un mod, fusionné dans l'éditeur. */
export default function AddTemplateDialog({ open, onClose, onAdd }: Props) {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const parsed = parseTemplate(text);
  const isEmpty =
    "settings" in parsed && Object.keys(parsed.settings).length === 0;

  const close = () => {
    setText("");
    onClose();
  };
  const submit = () => {
    if ("error" in parsed || isEmpty) return;
    onAdd(parsed.settings);
    close();
  };

  return (
    <Dialog open={open} onClose={close} maxWidth="sm" fullWidth>
      <DialogTitle>{t("armaReforgerMods.settings.template.title")}</DialogTitle>
      <DialogContent>
        <DialogContentText variant="body2" sx={{ mb: 2 }}>
          {t("armaReforgerMods.settings.template.help")}
        </DialogContentText>
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={8}
          maxRows={16}
          label={t("armaReforgerMods.settings.template.label")}
          placeholder={PLACEHOLDER}
          value={text}
          onChange={(event) => setText(event.target.value)}
          error={"error" in parsed}
          slotProps={{ htmlInput: { spellCheck: false } }}
          sx={{ mt: 1, "& textarea": { typography: "code" } }}
        />
        <ModSettingsErrorText error={"error" in parsed ? parsed : null} />
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>{t("common.cancel")}</Button>
        <Button
          variant="contained"
          disabled={"error" in parsed || isEmpty}
          onClick={submit}
        >
          {t("armaReforgerMods.settings.template.add")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
