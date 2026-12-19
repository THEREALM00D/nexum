import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type {
  ArmaReforgerModSettings,
  ArmaReforgerModSettingsFile,
} from "@shared/types";
import { useServer } from "../../../../../context/ServerContext";
import { useNotification } from "../../../../../context/NotificationContext";
import { useConfigLoad } from "../../../../../components/config/useConfigLoad";
import {
  appErrorMessage,
  errorMessage,
} from "../../../../../utils/appErrorMessage";
import {
  findFileDuplicate,
  formatModSettings,
  mergeModSettings,
  parseModSettings,
} from "../utils/modSettingsJson";

/**
 * Réglages des mods du serveur actif (`missionHeader` de config.json), édités
 * en texte : rien n'est écrit avant Enregistrer.
 */
export function useArmaReforgerModSettings() {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const { state } = useServer();
  const serverId = state.activeServerId ?? "";
  const [text, setText] = useState("");
  const [savedText, setSavedText] = useState("");
  const [saving, setSaving] = useState(false);
  const [fileText, setFileText] = useState("");
  const [templateText, setTemplateText] = useState<string>();
  const [retryCount, setRetryCount] = useState(0);

  const show = useCallback((settings: ArmaReforgerModSettings) => {
    const content = formatModSettings(settings);
    setText(content);
    setSavedText(content);
  }, []);
  const showFile = useCallback(
    (file: ArmaReforgerModSettingsFile) => {
      show(file.settings);
      setFileText(file.fileText);
    },
    [show],
  );
  const read = useCallback(
    () => window.api.armareforgermods.readSettings(serverId),
    [serverId],
  );
  const { loading, failed, markDirty, markClean } = useConfigLoad(
    read,
    showFile,
    false,
    retryCount,
  );

  const parsed = useMemo(() => parseModSettings(text), [text]);
  const fileDuplicate = useMemo(() => findFileDuplicate(fileText), [fileText]);
  const dirty = text !== savedText;
  useEffect(() => {
    if (dirty) markDirty();
    else markClean();
  }, [dirty, markDirty, markClean]);

  /** Relit le fichier : il a pu changer depuis (modifié à la main). */
  const discard = async () => {
    try {
      showFile(await read());
    } catch (error) {
      notify(errorMessage(t, error), "error");
    }
  };

  const save = async () => {
    if ("error" in parsed) return;
    setSaving(true);
    try {
      const file = await read();
      if (formatModSettings(file.settings) !== savedText) {
        notify(t("armaReforgerMods.settings.changedOnDisk"), "warning");
        return;
      }
      const result = await window.api.armareforgermods.writeSettings(
        serverId,
        parsed.settings,
      );
      if (!result.success) {
        notify(appErrorMessage(t, result.error), "error");
        return;
      }
      // Relu : le fichier réécrit n'a plus de clé en double.
      showFile(await read());
      notify(t("armaReforgerMods.settings.saved"), "success");
    } catch (error) {
      notify(errorMessage(t, error), "error");
    } finally {
      setSaving(false);
    }
  };

  /** Fusionne un modèle dans le texte affiché, sans enregistrer. */
  const addTemplate = (template: ArmaReforgerModSettings) => {
    if ("error" in parsed) return;
    const merged = mergeModSettings(parsed.settings, template);
    const content = formatModSettings(merged);
    setTemplateText(content);
    setText(content);
  };

  return {
    text,
    setText,
    parsed,
    dirty,
    loading,
    saving,
    /** Dernier modèle ajouté : Ctrl+Z l'annule dans l'éditeur. */
    templateText,
    /** Clé en double dans config.json, null sinon. */
    fileDuplicate,
    /** Lecture échouée : rien à afficher ni à enregistrer. */
    failed,
    retry: () => setRetryCount((count) => count + 1),
    save,
    discard,
    addTemplate,
  };
}
