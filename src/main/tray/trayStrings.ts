import type { ServerStatus } from "../../shared/types";
import type { AppLanguage } from "../i18n/language";

// Le main n'a pas react-i18next : textes du menu de l'icône, de la
// notification « Nexum continue en arrière-plan », de la confirmation avant
// de quitter (`server/quitGuard.ts`) et des alertes d'un serveur
// (`server/serverAlerts.ts` : relance abandonnée, démarrage auto raté) et du
// refus de démarrer d'un build QA ou de l'app à côté d'un build QA
// (`startup/qaData.ts`), en FR et EN. La langue vient du
// renderer (IPC `app:setLanguage`), mémorisée dans le store.
export type TrayLanguage = AppLanguage;

const STRINGS = {
  fr: {
    open: "Ouvrir Nexum",
    quit: "Quitter Nexum",
    start: "Démarrer",
    stop: "Arrêter",
    restart: "Redémarrer",
    noServers: "Aucun serveur",
    allHidden: "Serveurs masqués : ouvrir Nexum",
    tooltip: (running: number) =>
      running === 0
        ? "Nexum — aucun serveur en ligne"
        : `Nexum — ${running} serveur${running > 1 ? "s" : ""} en ligne`,
    hintTitle: "Nexum tourne toujours",
    hintBody:
      "Nexum reste ouvert dans la zone de notification pour garder vos sauvegardes et redémarrages planifiés. Clic droit sur l'icône pour quitter. Réglable dans Paramètres.",
    quitTitle: "Quitter Nexum",
    quitMessage: (n: number) =>
      n > 1
        ? `${n} serveurs lancés par Nexum sont en ligne`
        : "Un serveur lancé par Nexum est en ligne",
    quitDetail: (names: string) =>
      `${names}

Ils s'arrêtent avec Nexum : Nexum va d'abord les arrêter proprement (sauvegarde du monde), puis se fermer. Cela peut prendre jusqu'à une minute.`,
    quitStop: "Arrêter et quitter",
    quitCancel: "Annuler",
    quitUpdateMessage: (name: string) => `Mise à jour de « ${name} » en cours`,
    quitUpdateDetail:
      "Quitter maintenant interromprait SteamCMD : la mise à jour serait à refaire (le monde a été sauvegardé avant). Les serveurs suivants de l'action sur tous les serveurs ne seront pas traités.",
    quitUpdateWait: "Attendre la fin",
    quitUpdateAnyway: "Quitter quand même",
    stoppingTitle: "Arrêt des serveurs",
    stoppingBody: "Nexum arrête proprement les serveurs et se fermera ensuite.",
    crashGaveUpTitle: "Relance automatique abandonnée",
    crashGaveUpBody: (name: string, crashes: number, minutes: number) =>
      `« ${name} » a été relancé ${crashes} fois en moins de ${minutes} min (plantage ou démarrage bloqué) : Nexum ne le relance plus. Consultez ses logs puis démarrez-le à la main.`,
    watchdogStuckTitle: "Démarrage bloqué",
    watchdogStuckBody: (name: string, minutes: number) =>
      `« ${name} » n'avait pas fini de démarrer après ${minutes} min : Nexum l'a tué et relancé.`,
    watchdogGaveUpBody: (name: string, minutes: number) =>
      `« ${name} » ne finit pas de démarrer (${minutes} min) : Nexum ne le relance plus. Regardez ses logs.`,
    watchdogRamTitle: "RAM du serveur dépassée",
    watchdogRamBody: (name: string, limitGb: number, warned: boolean) =>
      `« ${name} » a dépassé ${limitGb} Go de RAM pendant 5 minutes : Nexum le redémarre${warned ? " (joueurs prévenus)" : ""}.`,
    watchdogRamGaveUpBody: (name: string, limitGb: number) =>
      `« ${name} » dépasse encore ${limitGb} Go de RAM après plusieurs redémarrages : Nexum ne le redémarre plus pour la RAM pendant quelques heures.`,
    autoStartFailedTitle: "Démarrage automatique impossible",
    autoRestartFailedTitle: "Relance automatique impossible",
    startFailedBody: (name: string) =>
      `« ${name} » n'a pas démarré. Consultez ses logs pour savoir pourquoi.`,
    qaBlockedTitle: "Nexum QA",
    qaBlockedBody:
      "Nexum est ouvert. Quittez-le (clic droit sur son icône dans la zone de notification, puis Quitter) avant de lancer Nexum QA : les deux piloteraient les mêmes serveurs.",
    qaCopyFailed: (reason: string) =>
      `La copie des données de Nexum a échoué (${reason}). Nexum QA ne démarre pas : relancez-le pour réessayer.`,
    qaRunningTitle: "Nexum",
    qaRunningBody:
      "Nexum QA est ouvert. Quittez-le avant d'ouvrir Nexum : les deux piloteraient les mêmes serveurs.",
    status: {
      running: "En ligne",
      starting: "Démarrage…",
      stopping: "Arrêt…",
      stopped: "Arrêté",
      crashed: "Planté",
    } as Record<ServerStatus, string>,
  },
  en: {
    open: "Open Nexum",
    quit: "Quit Nexum",
    start: "Start",
    stop: "Stop",
    restart: "Restart",
    noServers: "No servers",
    allHidden: "Hidden servers: open Nexum",
    tooltip: (running: number) =>
      running === 0
        ? "Nexum — no server online"
        : `Nexum — ${running} server${running > 1 ? "s" : ""} online`,
    hintTitle: "Nexum is still running",
    hintBody:
      "Nexum stays in the notification area to keep your scheduled backups and restarts running. Right-click the icon to quit. You can change this in Settings.",
    quitTitle: "Quit Nexum",
    quitMessage: (n: number) =>
      n > 1
        ? `${n} servers started by Nexum are online`
        : "A server started by Nexum is online",
    quitDetail: (names: string) =>
      `${names}

They stop with Nexum: Nexum will first stop them cleanly (the world is saved), then quit. This can take up to a minute.`,
    quitStop: "Stop and quit",
    quitCancel: "Cancel",
    quitUpdateMessage: (name: string) => `"${name}" is being updated`,
    quitUpdateDetail:
      "Quitting now would interrupt SteamCMD: the update would have to be done again (the world was backed up first). The next servers of the action on all servers won't be handled.",
    quitUpdateWait: "Wait for it",
    quitUpdateAnyway: "Quit anyway",
    stoppingTitle: "Stopping servers",
    stoppingBody:
      "Nexum is stopping the servers cleanly and will quit afterwards.",
    crashGaveUpTitle: "Auto-restart stopped",
    crashGaveUpBody: (name: string, crashes: number, minutes: number) =>
      `"${name}" was restarted ${crashes} times in less than ${minutes} min (crash or stuck start): Nexum no longer restarts it. Check its logs, then start it manually.`,
    watchdogStuckTitle: "Stuck start",
    watchdogStuckBody: (name: string, minutes: number) =>
      `"${name}" had not finished starting after ${minutes} min: Nexum killed and restarted it.`,
    watchdogGaveUpBody: (name: string, minutes: number) =>
      `"${name}" doesn't finish starting (${minutes} min): Nexum no longer restarts it. Check its logs.`,
    watchdogRamTitle: "Server RAM exceeded",
    watchdogRamBody: (name: string, limitGb: number, warned: boolean) =>
      `"${name}" used more than ${limitGb} GB of RAM for 5 minutes: Nexum is restarting it${warned ? " (players are warned)" : ""}.`,
    watchdogRamGaveUpBody: (name: string, limitGb: number) =>
      `"${name}" still uses more than ${limitGb} GB of RAM after several restarts: Nexum no longer restarts it for RAM for a few hours.`,
    autoStartFailedTitle: "Automatic start failed",
    autoRestartFailedTitle: "Automatic restart failed",
    startFailedBody: (name: string) =>
      `"${name}" did not start. Check its logs to see why.`,
    qaBlockedTitle: "Nexum QA",
    qaBlockedBody:
      "Nexum is open. Quit it (right-click its icon in the notification area, then Quit) before starting Nexum QA: both would control the same servers.",
    qaCopyFailed: (reason: string) =>
      `Copying the Nexum data failed (${reason}). Nexum QA won't start: launch it again to retry.`,
    qaRunningTitle: "Nexum",
    qaRunningBody:
      "Nexum QA is open. Quit it before opening Nexum: both would control the same servers.",
    status: {
      running: "Online",
      starting: "Starting…",
      stopping: "Stopping…",
      stopped: "Stopped",
      crashed: "Crashed",
    } as Record<ServerStatus, string>,
  },
};

export const trayStrings = (lang: TrayLanguage) => STRINGS[lang] ?? STRINGS.fr;
