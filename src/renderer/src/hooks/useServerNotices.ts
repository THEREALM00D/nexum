import { useEffect, useRef } from "react";
import type { Page } from "../App";
import { useTranslation } from "react-i18next";
import { useServer } from "../context/ServerContext";
import { useNotification } from "../context/NotificationContext";
import { useConfirmLeave } from "../context/UnsavedChangesContext";
import { serverService } from "../services/serverService";
import { appErrorMessage } from "../utils/appErrorMessage";

/**
 * Notifications envoyées par le main pour un serveur (vérifications faites au
 * démarrage, en arrière-plan, et relance après un plantage) :
 * - jeu pas à jour (`checkGameUpdateOnStart`) → bouton vers la page
 *   Installation, sauf install de la bibliothèque Steam (c'est Steam qui la
 *   met à jour) ;
 * - mods Valheim à mettre à jour ou dépréciés (`checkModUpdatesOnStart`) →
 *   bouton vers la page Mods ;
 * - relance après un plantage abandonnée (`crashRestart.ts`), démarrage
 *   auto ou relance qui échoue (`serverAlerts.ts`) → bouton vers la page Logs.
 * Le bouton sélectionne d'abord le serveur concerné, après confirmation s'il
 * y a une saisie en cours : il passe au-dessus d'une fenêtre ouverte (éditeur
 * d'un fichier de mod), et sans elle la saisie était perdue sans un mot. Déjà
 * sur ce serveur et cette page : rien à quitter, donc ni question ni action.
 */
export function useServerNotices(
  page: Page,
  openPage: (page: Page) => void,
): void {
  const { t } = useTranslation();
  const { state, switchActive } = useServer();
  const { notify } = useNotification();
  const confirmLeave = useConfirmLeave();

  // Valeurs lues au moment de l'événement, sans réabonner les écouteurs
  const latest = useRef({
    state,
    switchActive,
    confirmLeave,
    page,
    openPage,
    notify,
    t,
  });
  latest.current = {
    state,
    switchActive,
    confirmLeave,
    page,
    openPage,
    notify,
    t,
  };

  useEffect(() => {
    const serverName = (id: string) =>
      latest.current.state.servers.find((server) => server.id === id)?.name ??
      "";
    const goTo = async (id: string, target: Page) => {
      const { state, switchActive, confirmLeave, page, openPage } =
        latest.current;
      const otherServer = state.activeServerId !== id;
      if (!otherServer && page === target) return;
      if (!(await confirmLeave())) return;
      if (otherServer) await switchActive(id);
      openPage(target);
    };

    const stopGame = serverService.onGameUpdateAvailable((notice) => {
      const { notify, t } = latest.current;
      const params = {
        name: serverName(notice.serverId),
        build: notice.latestBuild,
      };
      if (notice.steamLibrary) {
        notify(t("gameUpdate.availableSteamLibrary", params), "warning");
        return;
      }
      notify(t("gameUpdate.available", params), "warning", {
        label: t("gameUpdate.update"),
        onClick: () => goTo(notice.serverId, "install"),
      });
    });

    const stopMods = serverService.onModUpdatesAvailable((notice) => {
      const { notify, t } = latest.current;
      const name = serverName(notice.serverId);
      const message = [
        notice.updates > 0 &&
          t("modUpdate.available", { name, count: notice.updates }),
        notice.deprecated > 0 &&
          t("modUpdate.deprecated", { name, count: notice.deprecated }),
      ]
        .filter(Boolean)
        .join(" ");
      notify(message, "warning", {
        label: t("modUpdate.open"),
        onClick: () => goTo(notice.serverId, "mods"),
      });
    });

    const stopCrash = serverService.onAutoRestartGaveUp((notice) => {
      const { notify, t } = latest.current;
      const params = {
        name: serverName(notice.serverId),
        crashes: notice.crashes,
        minutes: notice.minutes,
      };
      notify(t("autoRestart.gaveUp", params), "error", {
        label: t("autoRestart.viewLogs"),
        onClick: () => goTo(notice.serverId, "logs"),
      });
    });

    const stopStartFailed = serverService.onAutoStartFailed((notice) => {
      const { notify, t } = latest.current;
      const params = {
        name: serverName(notice.serverId),
        error: appErrorMessage(t, notice.error),
      };
      notify(
        notice.kind === "autoStart"
          ? t("autoStart.failed", params)
          : notice.kind === "stuckRestart"
            ? t("autoRestart.failedStuck", params)
            : t("autoRestart.failed", params),
        "error",
        {
          label: t("autoRestart.viewLogs"),
          onClick: () => goTo(notice.serverId, "logs"),
        },
      );
    });

    return () => {
      stopGame();
      stopMods();
      stopCrash();
      stopStartFailed();
    };
  }, []);
}
