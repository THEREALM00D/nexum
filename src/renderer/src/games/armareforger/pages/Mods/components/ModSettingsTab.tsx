import { useState } from "react";
import { Alert, Box, Button, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import { useTranslation } from "react-i18next";
import JsonEditor from "../../../../../components/common/JsonEditor";
import LoadingSkeleton from "../../../../../components/common/LoadingSkeleton";
import { useArmaReforgerModSettings } from "../hooks/useArmaReforgerModSettings";
import AddTemplateDialog from "./AddTemplateDialog";
import ModSettingsErrorText from "./ModSettingsErrorText";

/**
 * Onglet Réglages des mods : bloc `missionHeader` de config.json (ACE, WCS…).
 * Aucune source ne liste les clés d'un mod, d'où un éditeur de texte et
 * l'ajout d'un modèle copié de sa doc plutôt qu'un formulaire.
 */
export default function ModSettingsTab() {
  const { t } = useTranslation();
  const settings = useArmaReforgerModSettings();
  const [templateOpen, setTemplateOpen] = useState(false);
  const invalid = "error" in settings.parsed;
  const busy = settings.loading || settings.saving;

  // Sinon l'éditeur vide affichait « Aucun réglage de mod ».
  if (settings.failed) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={settings.retry}>
            {t("armaReforgerMods.notices.retry")}
          </Button>
        }
      >
        {t("armaReforgerMods.settings.unreadable")}
      </Alert>
    );
  }

  return (
    <Stack spacing={2}>
      <Alert severity="info">{t("armaReforgerMods.settings.notice")}</Alert>
      {settings.fileDuplicate && (
        <Alert severity="warning">
          {t("armaReforgerMods.settings.fileDuplicate", {
            key: settings.fileDuplicate.key,
            line: settings.fileDuplicate.line,
          })}
        </Alert>
      )}
      <Stack
        direction="row"
        useFlexGap
        sx={{ gap: 1.5, flexWrap: "wrap", alignItems: "center" }}
      >
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          disabled={busy || invalid}
          onClick={() => setTemplateOpen(true)}
        >
          {t("armaReforgerMods.settings.template.open")}
        </Button>
        {/* Dans la barre : l'éditeur ne bouge pas à chaque frappe. */}
        <Box sx={{ flex: "1 1 240px" }}>
          <ModSettingsErrorText
            error={"error" in settings.parsed ? settings.parsed : null}
          />
        </Box>
        <Stack direction="row" sx={{ gap: 1 }}>
          {settings.dirty && (
            <Button
              disabled={settings.saving}
              onClick={() => void settings.discard()}
            >
              {t("common.cancel")}
            </Button>
          )}
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={!settings.dirty || busy || invalid}
            onClick={() => void settings.save()}
          >
            {t("armaReforgerMods.settings.save")}
          </Button>
        </Stack>
      </Stack>
      <LoadingSkeleton loading={settings.loading} fullWidth>
        <JsonEditor
          value={settings.text}
          onChange={settings.setText}
          undoableValue={settings.templateText}
          readOnly={settings.saving}
          placeholder={t("armaReforgerMods.settings.empty")}
          ariaLabel={t("armaReforgerMods.tabs.settings")}
        />
      </LoadingSkeleton>
      <AddTemplateDialog
        open={templateOpen}
        onClose={() => setTemplateOpen(false)}
        onAdd={settings.addTemplate}
      />
    </Stack>
  );
}
