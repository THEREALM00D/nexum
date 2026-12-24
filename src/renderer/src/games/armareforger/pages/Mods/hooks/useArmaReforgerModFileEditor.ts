import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useServer } from "../../../../../context/ServerContext";
import { useNotification } from "../../../../../context/NotificationContext";
import { isStopped } from "../../../../../components/config/useConfigLoad";
import {
  appErrorMessage,
  errorMessage,
} from "../../../../../utils/appErrorMessage";
import { checkJson } from "../../../utils/jsonErrors";
import { formatJson } from "../../../utils/formatJson";

/** Fichier de mod ouvert dans l'éditeur : rien n'est écrit avant Enregistrer. */
export function useArmaReforgerModFileEditor(reloadFiles: () => void) {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const { state } = useServer();
  const serverId = state.activeServerId ?? "";
  const [path, setPath] = useState<string | null>(null);
  const [openedText, setOpenedText] = useState("");
  const [text, setText] = useState("");
  const [formattedText, setFormattedText] = useState<string>();
  const [saving, setSaving] = useState(false);

  // Différé : analyser un gros fichier à chaque frappe figerait la saisie.
  const deferredText = useDeferredValue(text);
  const error = useMemo(() => checkJson(deferredText), [deferredText]);
  const changed = text !== openedText;
  const openedFormatted = useMemo(
    () => (checkJson(openedText) ? null : formatJson(openedText)),
    [openedText],
  );

  // Saisie à ne pas perdre : une simple mise en forme n'en est pas une.
  const edited = changed && text !== openedFormatted;
  const locked = !isStopped(state.status);

  const showContent = (content: string) => {
    setOpenedText(content);
    setText(content);
    setFormattedText(undefined);
  };

  const current = useRef({ path, text });
  const wasLocked = useRef(locked);
  useEffect(() => {
    current.current = { path, text };
  }, [path, text]);

  // Fichier ouvert serveur lancé : un mod a pu le réécrire depuis, et
  // l'enregistrement serait refusé. Relu à l'arrêt, sauf si une saisie existe.
  useEffect(() => {
    const unlocked = wasLocked.current && !locked;
    wasLocked.current = locked;
    if (!unlocked || !path || edited) return;
    window.api.armareforgermods
      .readFile(serverId, path)
      .then((content) => {
        const shown = current.current;
        if (shown.path !== path || shown.text !== text) return;
        if (content !== openedText) showContent(content);
      })
      .catch((readError) => notify(errorMessage(t, readError), "error"));
  }, [locked, path, edited, serverId, text, openedText, notify, t]);

  const open = async (filePath: string) => {
    try {
      showContent(
        await window.api.armareforgermods.readFile(serverId, filePath),
      );
      setPath(filePath);
    } catch (readError) {
      notify(errorMessage(t, readError), "error");
      reloadFiles();
    }
  };

  const save = async () => {
    if (!path || checkJson(text)) return;
    setSaving(true);
    try {
      const result = await window.api.armareforgermods.writeFile(
        serverId,
        path,
        text,
        openedText,
      );
      if (!result.success) {
        notify(appErrorMessage(t, result.error), "error");
        return;
      }
      notify(t("armaReforgerMods.files.saved", { name: path }), "success");
      setPath(null);
      reloadFiles();
    } catch (writeError) {
      notify(errorMessage(t, writeError), "error");
    } finally {
      setSaving(false);
    }
  };

  return {
    path,
    text,
    setText,
    /** Erreur du JSON affiché, null s'il est valide. */
    error,
    /** Texte différent du fichier. */
    changed,
    edited,
    saving,
    /** Serveur lancé : le fichier se lit, ne s'enregistre pas. */
    locked,
    /** Dernière mise en forme : Ctrl+Z l'annule dans l'éditeur. */
    formattedText,
    format: () => {
      if (checkJson(text)) return;
      const formatted = formatJson(text);
      setFormattedText(formatted);
      setText(formatted);
    },
    open,
    close: () => setPath(null),
    save,
  };
}
