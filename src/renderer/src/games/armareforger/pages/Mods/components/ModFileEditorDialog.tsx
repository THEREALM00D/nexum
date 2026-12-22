import { useState, type KeyboardEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Tooltip,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import JsonEditor from "../../../../../components/common/JsonEditor";
import UnsavedChangesDialog from "../../../../../components/common/UnsavedChangesDialog";
import { useUnsavedChanges } from "../../../../../context/UnsavedChangesContext";
import { FONT_MONO } from "../../../../../theme";
import type { useArmaReforgerModFileEditor } from "../hooks/useArmaReforgerModFileEditor";
import ModSettingsErrorText from "./ModSettingsErrorText";

interface Props {
  editor: ReturnType<typeof useArmaReforgerModFileEditor>;
}

// Échap ferme d'abord la recherche de l'éditeur (Ctrl+F), pas la fenêtre.
const keepHandledEscape = (event: KeyboardEvent) => {
  if (event.key === "Escape" && event.defaultPrevented) event.stopPropagation();
};

/** Édition d'un fichier de mod, en texte : aucune source ne décrit ses clés. */
export default function ModFileEditorDialog({ editor }: Props) {
  const { t } = useTranslation();
  const [confirmClose, setConfirmClose] = useState(false);
  const { path, error, locked, saving } = editor;
  const saveDisabled = !editor.changed || !!error || locked || saving;
  useUnsavedChanges(path !== null && editor.edited);

  // Croix, Échap, clic à côté et bouton Fermer passent tous par ici.
  const requestClose = () => {
    if (saving) return;
    if (editor.edited) setConfirmClose(true);
    else editor.close();
  };

  return (
    <>
      <Dialog
        open={path !== null}
        onClose={requestClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontFamily: FONT_MONO, overflowWrap: "anywhere" }}>
          {path}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} onKeyDown={keepHandledEscape}>
            {locked && (
              <Alert severity="warning">
                {t("armaReforgerMods.files.locked")}
              </Alert>
            )}
            <Stack direction="row" sx={{ gap: 2, alignItems: "center" }}>
              <Box sx={{ flex: 1 }}>
                <ModSettingsErrorText error={error} />
              </Box>
              <Tooltip title={t("armaReforgerMods.files.formatHint")}>
                <span>
                  <Button disabled={!!error || saving} onClick={editor.format}>
                    {t("armaReforgerMods.files.format")}
                  </Button>
                </span>
              </Tooltip>
            </Stack>
            <JsonEditor
              value={editor.text}
              onChange={editor.setText}
              undoableValue={editor.formattedText}
              readOnly={locked || saving}
              ariaLabel={path ?? ""}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={requestClose}>
            {t("armaReforgerMods.files.close")}
          </Button>
          <Button
            variant="contained"
            disabled={saveDisabled}
            onClick={() => void editor.save()}
          >
            {t("armaReforgerMods.files.save")}
          </Button>
        </DialogActions>
      </Dialog>
      <UnsavedChangesDialog
        open={confirmClose}
        name={path ?? ""}
        saveLabel={t("armaReforgerMods.files.save")}
        saveDisabled={saveDisabled}
        onKeepEditing={() => setConfirmClose(false)}
        onDiscard={() => {
          setConfirmClose(false);
          editor.close();
        }}
        onSave={() => {
          setConfirmClose(false);
          void editor.save();
        }}
      />
    </>
  );
}
