import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ArkServerApiInfo } from "@shared/types";
import { useServer } from "../../../../../../context/ServerContext";
import { useNotification } from "../../../../../../context/NotificationContext";
import { errorMessage } from "../../../../../../utils/appErrorMessage";

/**
 * ServerAPI du serveur affiché (null s'il n'est pas installé). Relu à
 * chaque changement de statut du serveur et sur `refresh` : l'état des
 * plugins arrive dans le log de ServerAPI quelques secondes après le
 * lancement.
 */
export function useServerApiInfo() {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const { state } = useServer();
  const serverId = state.activeServerId ?? "";
  const status = state.statuses[serverId];
  const [info, setInfo] = useState<ArkServerApiInfo | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let cancelled = false;
    window.api.arkServerApi
      .get(serverId)
      .then((result) => {
        if (!cancelled) setInfo(result);
      })
      .catch((error) => {
        if (!cancelled) notify(errorMessage(t, error), "error");
      });
    return () => {
      cancelled = true;
    };
    // Le statut ne sert qu'à relire après un démarrage ou un arrêt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverId, status, revision]);

  return { info, refresh: () => setRevision((count) => count + 1) };
}
