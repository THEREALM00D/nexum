import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { useServer } from "../../../../../context/ServerContext";
import { useNotification } from "../../../../../context/NotificationContext";
import { useConfigLoad } from "../../../../../components/config/useConfigLoad";
import {
  appErrorMessage,
  errorMessage,
} from "../../../../../utils/appErrorMessage";
import { checkJson } from "../../../utils/jsonErrors";
import { formatJson } from "../../../utils/formatJson";

/** config.json en texte : rien n'est écrit avant Enregistrer. */
export function useRawConfig() {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const { state } = useServer();
  const serverId = state.activeServerId ?? "";
  const [text, setText] = useState("");
  const [savedText, setSavedText] = useState("");
  const [formattedText, setFormattedText] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const read = useCallback(
    () => window.api.armareforgerconfig.readRaw(serverId),
    [serverId],
  );
  const showContent = (content: string) => {
    setText(content);
    setSavedText(content);
    setFormattedText(undefined);
  };
  const { loading, failed, markDirty, markClean } = useConfigLoad(
    read,
    showContent,
    false,
    retryCount,
  );

  const dirty = text !== savedText;
  useEffect(() => {
    if (dirty) markDirty();
    else markClean();
  }, [dirty, markDirty, markClean]);

  // Différé : analyser tout le fichier à chaque frappe ralentirait la saisie.
  const deferredText = useDeferredValue(text);
  // Texte pas encore arrivé (1er rendu après la lecture) : pas une erreur.
  const pending = loading || failed || (deferredText === "" && text !== "");
  const error = useMemo(
    () => (pending ? null : checkJson(deferredText)),
    [pending, deferredText],
  );

  // Relu sur le disque : la page Mods a pu l'enregistrer entre-temps.
  const discard = async () => {
    try {
      showContent(await read());
    } catch (readError) {
      notify(errorMessage(t, readError), "error");
    }
  };

  const format = () => {
    if (checkJson(text)) return;
    const formatted = formatJson(text);
    setFormattedText(formatted);
    setText(formatted);
  };

  const save = async () => {
    if (checkJson(text)) return;
    setSaving(true);
    try {
      const result = await window.api.armareforgerconfig.writeRaw(
        serverId,
        text,
        savedText,
      );
      if (!result.success) {
        notify(appErrorMessage(t, result.error), "error");
        return;
      }
      setSavedText(text);
      notify(t("armaReforgerConfig.raw.saved"), "success");
    } catch (writeError) {
      notify(errorMessage(t, writeError), "error");
    } finally {
      setSaving(false);
    }
  };

  return {
    text,
    setText,
    /** Dernière mise en forme : Ctrl+Z l'annule dans l'éditeur. */
    formattedText,
    error,
    loading,
    /** Lecture échouée : un enregistrement viderait le fichier. */
    failed,
    retry: () => setRetryCount((count) => count + 1),
    dirty,
    saving,
    discard,
    format,
    save,
  };
}
