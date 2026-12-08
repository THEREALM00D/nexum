import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ModRegistry } from "@shared/types";
import { REGISTRY_LABEL } from "../utils/modPageUrl";

interface Props {
  open: boolean;
  onClose: () => void;
  onInstall: (registry: ModRegistry, code: string) => Promise<void>;
}

/**
 * « Installer via un code » : `Auteur-NomDuMod-Version` et son registre
 * (le même code peut exister sur Thunderstore et Hexium).
 */
export default function InstallCodeDialog({ open, onClose, onInstall }: Props) {
  const { t } = useTranslation();
  const [code, setCode] = useState("");
  const [registry, setRegistry] = useState<ModRegistry>("thunderstore");

  const submit = async () => {
    if (!code.trim()) return;
    onClose();
    await onInstall(registry, code.trim());
    setCode("");
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{t("valheimMods.thunderstore.title")}</DialogTitle>
      <DialogContent>
        <ToggleButtonGroup
          value={registry}
          exclusive
          size="small"
          onChange={(_, value) => value && setRegistry(value as ModRegistry)}
          sx={{ mt: 1, mb: 1 }}
        >
          <ToggleButton value="thunderstore">
            {REGISTRY_LABEL.thunderstore}
          </ToggleButton>
          <ToggleButton value="hexium">{REGISTRY_LABEL.hexium}</ToggleButton>
        </ToggleButtonGroup>
        <TextField
          autoFocus
          fullWidth
          size="small"
          label={t("valheimMods.thunderstore.label")}
          helperText={t("valheimMods.thunderstore.helper")}
          placeholder="denikson-BepInExPack_Valheim-5.4.2202"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && submit()}
        />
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
