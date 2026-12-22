import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNotification } from "../../../../../context/NotificationContext";
import { useUnsavedChanges } from "../../../../../context/UnsavedChangesContext";

interface ListState {
  value: string;
  /** Texte lu ou enregistré en dernier. */
  stored: string;
  saved: boolean;
}

function useList(
  getter: () => Promise<string[]>,
  setter: (list: string[]) => Promise<void>,
) {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const [state, setState] = useState<ListState>({
    value: "",
    stored: "",
    saved: false,
  });
  const [loading, setLoading] = useState(true);
  useUnsavedChanges(state.value !== state.stored);

  useEffect(() => {
    getter()
      .then((list) => {
        const value = list.join("\n");
        setState({ value, stored: value, saved: false });
      })
      .catch(() =>
        notify(t("valheimConfig.administration.loadFailed"), "error"),
      )
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (value: string) => {
    setState((previous) => ({ ...previous, value, saved: false }));
  };

  const handleSave = async () => {
    const sent = state.value;
    const list = sent
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    try {
      await setter(list);
      setState((previous) => ({
        ...previous,
        // Texte envoyé, pas celui tapé pendant l'enregistrement
        stored: sent,
        saved: true,
      }));
      setTimeout(
        () => setState((previous) => ({ ...previous, saved: false })),
        2000,
      );
    } catch {
      notify(t("valheimConfig.administration.saveFailed"), "error");
    }
  };

  return {
    value: state.value,
    saved: state.saved,
    loading,
    handleChange,
    handleSave,
  };
}

export function useValheimAdminLists() {
  const adminList = useList(
    () => window.api.valheim.getAdminList(),
    (list) => window.api.valheim.setAdminList(list),
  );
  const bannedList = useList(
    () => window.api.valheim.getBannedList(),
    (list) => window.api.valheim.setBannedList(list),
  );
  const permittedList = useList(
    () => window.api.valheim.getPermittedList(),
    (list) => window.api.valheim.setPermittedList(list),
  );

  return { adminList, bannedList, permittedList };
}
