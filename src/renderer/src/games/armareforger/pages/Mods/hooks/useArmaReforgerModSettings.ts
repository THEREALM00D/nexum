import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ArmaReforgerModSettings } from "@shared/types";
import { useServer } from "../../../../../context/ServerContext";
import { useNotification } from "../../../../../context/NotificationContext";
import { useConfigLoad } from "../../../../../components/config/useConfigLoad";
import {
  appErrorMessage,
  errorMessage,
} from "../../../../../utils/appErrorMessage";
import {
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

  const show = useCallback((settings: ArmaReforgerModSettings) => {
    const content = formatModSettings(settings);
    setText(content);
    setSavedText(content);
  }, []);
  const read = useCallback(
    () => window.api.armareforgermods.readSettings(serverId),
    [serverId],
  );
  const { loading, failed, markDirty, markClean } = useConfigLoad(read, show);

  const parsed = useMemo(() => parseModSettings(text), [text]);
  const dirty = text !== savedText;
  useEffect(() => {
    if (dirty) markDirty();
    else markClean();
  }, [dirty, markDirty, markClean]);

  /** Relit le fichier : il a pu changer depuis (modifié à la main). */
  const discard = async () => {
    try {
      show(await read());
    } catch (error) {
      notify(errorMessage(t, error), "error");
    }
  };

  const save = async () => {
    if ("error" in parsed) return;
    setSaving(true);
    try {
      if (formatModSettings(await read()) !== savedText) {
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
      show(parsed.settings);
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
    setText(formatModSettings(mergeModSettings(parsed.settings, template)));
  };

  return {
    text,
    setText,
    parsed,
    dirty,
    loading,
    saving,
    // Lecture échouée : un enregistrement effacerait les réglages du fichier.
    readOnly: failed,
    save,
    discard,
    addTemplate,
  };
}
