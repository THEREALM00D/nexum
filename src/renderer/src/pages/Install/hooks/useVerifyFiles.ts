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

// Page remontée pendant une vérification (changement de page) : l'état est
// relu jusqu'à la fin, le résultat reste dans le journal du serveur.
const POLL_MS = 3000;

/**
 * « Vérifier les fichiers » de la page Installation : SteamCMD `validate`
 * sans changer de version (refusé par le main si le serveur n'est pas
 * confirmé à jour). Le journal passe par `steamcmd:progress`, comme une
 * installation ; un échec y est écrit par `reportFailure` (useInstall).
 */
export function useVerifyFiles(
  clearLogs: () => void,
  reportFailure: (error: string | undefined) => void,
) {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const { state } = useServer();
  const serverId = state.activeServerId;
  const [verifying, setVerifying] = useState(false);
  const [outcome, setOutcome] = useState<VerifyOutcome | null>(null);
  // Cas courant (pas la bibliothèque Steam) : place du bouton réservée.
  const [steamLibrary, setSteamLibrary] = useState(false);
  const [infoLoading, setInfoLoading] = useState(true);
  // Vérification lancée avant que la page soit remontée.
  const [runningElsewhere, setRunningElsewhere] = useState(false);

  useEffect(() => {
    if (!serverId) return;
    let stale = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const read = () =>
      steamService
        .installInfo(serverId)
        .then((info) => {
          if (stale) return;
          setSteamLibrary(info.steamLibrary);
          setRunningElsewhere(info.verifying);
          if (info.verifying) timer = setTimeout(read, POLL_MS);
        })
        .catch((error) => {
          if (!stale) notify(errorMessage(t, error), "error");
        })
        .finally(() => {
          if (!stale) setInfoLoading(false);
        });
    void read();
    return () => {
      stale = true;
      clearTimeout(timer);
    };
    // Installer dans un autre dossier change le chemin sans remonter la page.
  }, [serverId, state.serverPath]); // eslint-disable-line react-hooks/exhaustive-deps

  const verify = async () => {
    if (!serverId) return;
    setVerifying(true);
    setOutcome(null);
    clearLogs();
    try {
      const result = await steamService.verifyFiles(serverId);
      if (result.success)
        setOutcome(
          result.repairedFiles
            ? {
                kind: "repaired",
                files: result.repairedFiles,
                bytes: result.repairedBytes ?? 0,
              }
            : { kind: "intact" },
        );
      else if (result.error?.includes("STEAMCMD_VERIFY_UPDATE_AVAILABLE"))
        setOutcome({
          kind: "updateAvailable",
          message: appErrorMessage(t, result.error),
        });
      else reportFailure(result.error);
    } catch (error) {
      notify(errorMessage(t, error), "error");
    } finally {
      setVerifying(false);
    }
  };

  return {
    verifying: verifying || runningElsewhere,
    outcome,
    steamLibrary,
    infoLoading,
    serverRunning: !isStopped(state.status),
    verify,
    /** Une mise à jour ou une installation rend le résultat périmé. */
    resetOutcome: () => setOutcome(null),
  };
}
