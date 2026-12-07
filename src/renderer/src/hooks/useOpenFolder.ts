import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useNotification } from "../context/NotificationContext";
import { errorMessage } from "../utils/appErrorMessage";

/**
 * Ouvre un dossier que le jeu ne crée qu'au premier démarrage (config,
 * monde) : créé vide s'il manque, si le dossier du serveur (`serverRoot`)
 * existe. Un échec est notifié au lieu de ne rien faire. Pour un dossier qui
 * doit déjà exister (dossier du serveur) : `window.api.shell.openPath`.
 */
export function useOpenFolder() {
  const { t } = useTranslation();
  const { notify } = useNotification();
  return useCallback(
    async (path: string, serverRoot?: string) => {
      try {
        await window.api.shell.openFolder(path, serverRoot);
      } catch (error) {
        notify(errorMessage(t, error), "error");
      }
    },
    [notify, t],
  );
}
