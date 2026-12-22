import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ArmaReforgerModFiles } from "@shared/types";
import { useServer } from "../../../../../context/ServerContext";
import { useNotification } from "../../../../../context/NotificationContext";
import { errorMessage } from "../../../../../utils/appErrorMessage";

/** Fichiers de réglages que les mods ont créés dans le profil du serveur. */
export function useArmaReforgerModFiles() {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const { state } = useServer();
  const serverId = state.activeServerId;
  const [data, setData] = useState<ArmaReforgerModFiles | null>(null);
  const [loading, setLoading] = useState(true);
  // Deux lectures qui se chevauchent : seule la dernière lancée est gardée.
  const requestRef = useRef(0);

  const reload = useCallback(async () => {
    if (!serverId) return;
    const request = ++requestRef.current;
    try {
      const files = await window.api.armareforgermods.listFiles(serverId);
      if (request === requestRef.current) setData(files);
    } catch (error) {
      notify(errorMessage(t, error), "error");
    } finally {
      if (request === requestRef.current) setLoading(false);
    }
  }, [serverId, notify, t]);

  // Les mods créent leurs fichiers au démarrage du serveur.
  useEffect(() => {
    void reload();
  }, [reload, state.status]);

  return { data, loading, reload };
}
