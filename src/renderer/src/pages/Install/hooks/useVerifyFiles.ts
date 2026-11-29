import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useServer } from "../../../context/ServerContext";
import { useNotification } from "../../../context/NotificationContext";
import { isStopped } from "../../../components/config/useConfigLoad";
import { steamService } from "../../../services/steamService";
import { appErrorMessage, errorMessage } from "../../../utils/appErrorMessage";

export type VerifyOutcome =
  | { kind: "repaired"; files: number; bytes: number }
  | { kind: "intact" }
  /** Une mise à jour existe : la vérification installerait le dernier build. */
  | { kind: "updateAvailable"; message: string };

/**
 * « Vérifier les fichiers » de la page Installation : SteamCMD `validate`
 * sans changer de version (refusé par le main si une mise à jour existe).
 * Le journal passe par `steamcmd:progress`, comme une installation.
 */
export function useVerifyFiles(clearLogs: () => void) {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const { state } = useServer();
  const serverId = state.activeServerId;
  const [verifying, setVerifying] = useState(false);
  const [outcome, setOutcome] = useState<VerifyOutcome | null>(null);
  // Bibliothèque Steam : bouton caché (Steam vérifie lui-même ses fichiers).
  const [steamLibrary, setSteamLibrary] = useState(true);

  useEffect(() => {
    if (!serverId) return;
    steamService
      .installInfo(serverId)
      .then((info) => setSteamLibrary(info.steamLibrary))
      .catch(() => setSteamLibrary(true));
  }, [serverId]);

  const verify = async () => {
    if (!serverId) return;
    setVerifying(true);
    setOutcome(null);
    clearLogs();
    try {
      const result = await steamService.verifyFiles(serverId);
      if (result.success)
        setOutcome(
          result.repairedFiles || result.repairedBytes
            ? {
                kind: "repaired",
                files: result.repairedFiles ?? 0,
                bytes: result.repairedBytes ?? 0,
              }
            : { kind: "intact" },
        );
      else if (result.error?.includes("STEAMCMD_VERIFY_UPDATE_AVAILABLE"))
        setOutcome({
          kind: "updateAvailable",
          message: appErrorMessage(t, result.error),
        });
      else notify(appErrorMessage(t, result.error), "error");
    } catch (error) {
      notify(errorMessage(t, error), "error");
    } finally {
      setVerifying(false);
    }
  };

  return {
    verifying,
    outcome,
    steamLibrary,
    serverRunning: !isStopped(state.status),
    verify,
  };
}
