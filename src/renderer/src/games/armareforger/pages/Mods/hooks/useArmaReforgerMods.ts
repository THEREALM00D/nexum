import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ArmaReforgerModsState } from "@shared/types";
import { useServer } from "../../../../../context/ServerContext";
import { useNotification } from "../../../../../context/NotificationContext";
import {
  appErrorMessage,
  errorMessage,
} from "../../../../../utils/appErrorMessage";

type Result = { success: boolean; error?: string };

/**
 * Mods du serveur actif. Chaque changement est enregistré tout de suite
 * (config.json, lu par le serveur au démarrage) puis la liste est relue.
 */
export function useArmaReforgerMods() {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const { state } = useServer();
  const serverId = state.activeServerId;
  const [data, setData] = useState<ArmaReforgerModsState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  // Deux lectures qui se chevauchent : seule la dernière lancée est gardée.
  // Un changement de serveur remonte la page (key d'App.tsx).
  const requestRef = useRef(0);

  const reload = useCallback(
    async (retryWorkshop = false) => {
      if (!serverId) return;
      const request = ++requestRef.current;
      try {
        const modsState = await window.api.armareforgermods.list(
          serverId,
          retryWorkshop,
        );
        if (request === requestRef.current) setData(modsState);
      } catch (error) {
        notify(errorMessage(t, error), "error");
      } finally {
        if (request === requestRef.current) setLoading(false);
      }
    },
    [serverId, notify, t],
  );

  // Le serveur télécharge les mods au démarrage : relu à chaque changement
  // de statut (versions téléchargées, dossiers hors liste).
  useEffect(() => {
    void reload();
  }, [reload, state.status]);

  const run = useCallback(
    async (action: (id: string) => Promise<Result>): Promise<boolean> => {
      if (!serverId) return false;
      setBusy(true);
      try {
        const result = await action(serverId);
        if (!result.success) {
          notify(appErrorMessage(t, result.error), "error");
          return false;
        }
        await reload();
        return true;
      } catch (error) {
        notify(errorMessage(t, error), "error");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [serverId, notify, reload, t],
  );

  // Relecture demandée par l'utilisateur, Workshop compris (sinon pas réessayé
  // pendant une minute après un échec) : actions désactivées pendant.
  const retry = async () => {
    setBusy(true);
    await reload(true);
    setBusy(false);
  };

  const api = window.api.armareforgermods;
  return {
    data,
    loading,
    busy,
    reload,
    retry,
    /** ID ou lien du Workshop. */
    add: (input: string) => run((id) => api.add(id, input)),
    remove: (modId: string) => run((id) => api.remove(id, modId)),
    setEnabled: (modId: string, enabled: boolean) =>
      run((id) => api.setEnabled(id, modId, enabled)),
    setVersion: (modId: string, version: string | null) =>
      run((id) => api.setVersion(id, modId, version)),
  };
}
