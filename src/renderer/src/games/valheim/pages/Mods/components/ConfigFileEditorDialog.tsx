import { useDeferredValue, useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { CfgEntry } from "../utils/cfgParser";
import SearchField from "../../../../../components/common/SearchField";
import UnsavedChangesDialog from "../../../../../components/common/UnsavedChangesDialog";
import { useUnsavedChanges } from "../../../../../context/UnsavedChangesContext";
import CfgStructuredEditor from "./CfgStructuredEditor";
import { FONT_MONO } from "../../../../../theme";

interface Props {
  fileName: string | null;
  /** Recherche appliquée à l'ouverture (reprise de la liste des fichiers). */
  initialSearch: string;
  entries: CfgEntry[];
  saving: boolean;
  /** Modifications non sauvegardées : la fermeture demande confirmation. */
  dirty: boolean;
  onChange: (lineIndex: number, value: string) => void;
  onClose: () => void;
  onSave: () => void;
}

export default function ConfigFileEditorDialog({
  fileName,
  initialSearch,
  entries,
  saving,
  dirty,
  onChange,
  onClose,
  onSave,
}: Props) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  // La saisie reste fluide : le filtrage (lourd sur un gros fichier) est différé.
  const deferredSearch = useDeferredValue(search);

  const [confirmClose, setConfirmClose] = useState(false);
  useUnsavedChanges(fileName !== null && dirty);

  useEffect(() => {
    setSearch(initialSearch);
    setConfirmClose(false);
  }, [fileName, initialSearch]);

  // Croix/Échap/clic à côté/bouton Fermer passent tous par ici
  const requestClose = () => {
    if (saving) return;
    if (dirty) setConfirmClose(true);
    else onClose();
  };

  return (
    <>
      <Dialog
        open={fileName !== null}
        onClose={requestClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontFamily: FONT_MONO }}>{fileName}</DialogTitle>
        {/* Hors de DialogContent : la recherche reste visible au défilement */}
        <Box sx={{ px: 3, pt: 1, pb: 2 }}>
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder={t("valheimMods.configs.searchSettings")}
            sx={{ width: "100%" }}
          />
        </Box>
        <DialogContent sx={{ pt: 0 }}>
          <CfgStructuredEditor
            entries={entries}
            search={deferredSearch}
            onChange={onChange}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={requestClose}>
            {t("valheimMods.configs.close")}
          </Button>
          <Button variant="contained" disabled={saving} onClick={onSave}>
            {t("valheimMods.configs.save")}
          </Button>
        </DialogActions>
      </Dialog>

      <UnsavedChangesDialog
        open={confirmClose}
        name={fileName ?? ""}
        saveLabel={t("valheimMods.configs.save")}
        saveDisabled={saving}
        onKeepEditing={() => setConfirmClose(false)}
        onDiscard={() => {
          setConfirmClose(false);
          onClose();
        }}
        onSave={() => {
          setConfirmClose(false);
          onSave();
        }}
      />
    </>
  );
}
