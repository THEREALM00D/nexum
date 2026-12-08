import { getLanguage } from "./language";
import type { ConsoleSignal } from "../server/windowsCtrlC";
import type { BulkAction, CpuPriority } from "../../shared/types";

// Textes écrits par le main dans les logs d'un serveur et dans le journal
// d'installation, dans la langue de l'interface au moment où la ligne est
// écrite (une session reste donc dans la langue choisie à ce moment-là).
// Le préfixe `[Manager]` n'est pas traduit : la page Logs s'en sert pour
// colorer les lignes de Nexum. `EN` a le type de `FR` : une clé oubliée ne
// compile pas.

/** Taille lisible dans une ligne de log (Ko sous 1 Mo, une décimale). */
const sizeText = (bytes: number, locale: string, kilo: string, mega: string) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024)).toLocaleString(locale)} ${kilo}`
    : `${(Math.round((bytes / 1024 / 1024) * 10) / 10).toLocaleString(locale)} ${mega}`;

const FR = {
  // Démarrage / arrêt (ServerManager)
  adoptedDetected: (pid: number) => `Processus existant détecté (PID ${pid}).`,
  adoptedWithLogFile:
    "Serveur lancé avant l'ouverture de Nexum : suite du log lue dans le fichier de log du jeu.",
  adoptedNoOutput:
    "Serveur lancé avant l'ouverture de Nexum : sa sortie n'est pas récupérable, seules les lignes de Nexum sont enregistrées pour cette session.",
  adoptedGone: (pid: number) => `Processus adopté (PID ${pid}) disparu.`,
  starting: (exe: string) => `Démarrage du serveur (${exe})...`,
  args: (args: string) => `Arguments : ${args}`,
  processStarted: "Processus démarré.",
  exited: (code: number | null) =>
    `Le serveur s'est arrêté (code ${code ?? "?"}).`,
  gameCrashed: (hex: string, name: string | null) =>
    `Le serveur du jeu a planté (${hex}${name ? `, ${name}` : ""}) : c'est une erreur du jeu lui-même, pas de Nexum. Les dernières lignes ci-dessus montrent ce qu'il faisait.`,
  crashNames: {
    "0xC0000005": "violation d'accès",
    "0xC00000FD": "dépassement de pile",
    "0xC0000374": "corruption du tas",
    "0xC0000409": "arrêt d'urgence du programme",
  } as Record<string, string>,
  consoleClosed: (hex: string) =>
    `Le serveur a été fermé depuis sa console (${hex} : CTRL+C, CTRL+Pause ou fermeture de la fenêtre), pas par Nexum.`,
  processError: (msg: string) => `Erreur du processus : ${msg}`,
  launcherExited:
    "Le serveur s'est arrêté sans que Nexum le demande. ServerAPI ne transmet pas le code de sortie du jeu : l'arrêt est traité comme un plantage.",
  announceSent: (msg: string) => `Annonce envoyée : ${msg}`,
  saving: "Sauvegarde en cours...",
  saved: "Sauvegarde terminée.",
  shutdownSent: (s: number) => `Arrêt demandé à l'API (attente ${s} s).`,
  rconExitIn: (seconds: number) => `Arrêt par RCON dans ${seconds} s...`,
  rconExitSent:
    "Arrêt demandé par RCON (DoExit) : le serveur sauvegarde le monde puis quitte.",
  apiUnavailable: (err: string) => `API indisponible : ${err}`,
  rconUnavailable: (error: string) => `RCON indisponible : ${error}`,
  notResponding: "Le processus ne répond pas, arrêt forcé via taskkill...",
  waitingGraceful: (s: number) => `Attente de l'arrêt propre (${s} s)...`,
  forceKill: "Arrêt forcé via taskkill...",
  cpuPriorityNames: {
    low: "Basse",
    belowNormal: "Sous la normale",
    normal: "Normale",
    aboveNormal: "Au-dessus de la normale",
    high: "Haute",
  } as Record<CpuPriority, string>,
  processTuningApplied: (
    priority: string,
    cores: string | null,
    processes: number,
  ) =>
    `Processeur : priorité ${priority}, ${cores === null ? "tous les cœurs" : `cœurs ${cores}`} (${processes} processus).`,
  processTuningReset: (processes: number) =>
    `Processeur : priorité Normale et tous les cœurs remis (${processes} processus, réglés avant par Nexum ou un autre outil).`,
  processTuningFailed: (reason: string) =>
    `Priorité et cœurs du processeur non appliqués (serveur lancé en administrateur ou par un autre utilisateur ?) : ${reason}`,
  arkProfilesSaved: (count: number) =>
    `Profils des joueurs sauvegardés : ${count} (les profils inchangés ne sont pas recopiés).`,
  arkProfilesFailed: (reason: string) =>
    `Sauvegarde des profils des joueurs impossible : ${reason}`,
  arkProfileRestored: (name: string, date: string, previousKept: boolean) =>
    `Profil de ${name} restauré (version du ${date}).${previousKept ? " Le profil d'avant a été sauvegardé." : ""}`,
  arkProfilesAnnounce: "Profils des joueurs sauvegardés.",
  configBackupRestored: (date: string) =>
    `Configuration du jeu restaurée (sauvegarde du ${date}). La configuration d'avant a été sauvegardée.`,
  /** Vue des différences : secret masqué qui a changé. */
  secretChanged: "modifié",
  configBackupFailed: (reason: string) =>
    `Sauvegarde de la configuration du jeu impossible : ${reason}`,
  arkModsCleaned: (mods: number, megabytes: number) =>
    `Dossier des mods nettoyé, ${megabytes.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo libérés${mods > 0 ? ` (${mods} mod${mods > 1 ? "s" : ""} hors liste : le serveur ${mods > 1 ? "les retéléchargera s'ils reviennent" : "le retéléchargera s'il revient"} dans la liste)` : ""}.`,
  stuckStartKilled: (minutes: number, attempt: number, max: number) =>
    `Le serveur n'a pas fini de démarrer après ${minutes} min (pas de ligne « prêt » dans son log) : arrêt forcé, relance dans 10 s (essai ${attempt} sur ${max}).`,
  stuckStartRestarted: (attempt: number, max: number) =>
    `Relancé automatiquement après un démarrage bloqué (tentative ${attempt}/${max}).`,
  ramLimitGaveUp: (limitGb: number, max: number, hours: number) =>
    `RAM du serveur encore au-dessus de ${limitGb} Go, déjà redémarré ${max} fois pour ça en ${hours} h : plus de redémarrage automatique pour la RAM pendant quelques heures. Cherchez la cause (mods, fuite de mémoire) ou relevez la limite.`,
  stuckStartGaveUp: (minutes: number, max: number) =>
    `Le serveur n'a pas fini de démarrer après ${minutes} min, déjà relancé ${max} fois en 30 min : arrêt forcé, plus de relance automatique.`,
  ramLimitExceeded: (ramGb: number, limitGb: number, warned: boolean) =>
    `RAM du serveur au-dessus de ${limitGb} Go pendant 5 minutes (${ramGb.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Go) : ${warned ? "redémarrage avec annonces aux joueurs." : "redémarrage."}`,
  killRequested:
    "Arrêt forcé demandé depuis le Dashboard, sans annonce ni sauvegarde.",
  saveNowRequested: "Sauvegarde du monde demandée depuis le Dashboard...",
  saveNowDone: "Monde sauvegardé.",
  gracefulSignal: (signal: ConsoleSignal) =>
    `Envoi d'un arrêt propre (${signal === "ctrlBreak" ? "CTRL+Pause" : "CTRL+C"})...`,
  stoppingAdopted: "Arrêt du processus adopté...",
  stopping: "Arrêt du serveur...",
  stopRefused: (status: string, pid: number | null) =>
    `Arrêt refusé : le serveur n'est pas lancé (statut ${status}, PID ${pid ?? "aucun"}).`,
  stoppingBeforeQuit:
    "Fermeture de Nexum : arrêt propre du serveur avant de quitter.",

  // Démarrage (startServer)
  activeMods: (count: number, list: string) =>
    `Mods actifs (${count}) : ${list}`,
  noActiveMods: "Aucun mod actif.",
  autoStarted: "Démarré automatiquement à l'ouverture de Nexum.",
  autoStartFailed: (err: string) => `Démarrage automatique impossible : ${err}`,

  // Relance après un plantage (crashRestart)
  autoRestarting: (seconds: number, attempt: number, max: number) =>
    `Relance automatique dans ${seconds} s (tentative ${attempt}/${max}).`,
  autoRestarted: (attempt: number, max: number) =>
    `Relancé automatiquement après un plantage (tentative ${attempt}/${max}).`,
  autoRestartFailed: (err: string) => `Relance automatique impossible : ${err}`,
  autoRestartGaveUp: (max: number, minutes: number) =>
    `Relance automatique abandonnée : ${max} relances automatiques (plantage ou démarrage bloqué) en moins de ${minutes} min. Consultez les logs des sessions précédentes, puis démarrez le serveur à la main.`,

  // Vérifications au démarrage
  gameUpToDate: (build: string) => `Serveur à jour (build ${build}).`,
  gameUpdateAvailable: (installed: string, latest: string) =>
    `Mise à jour du serveur disponible (build installé ${installed}, dernier build ${latest}) : les joueurs qui ont mis le jeu à jour ne pourront pas se connecter. `,
  gameUpdateHowSteam:
    "Serveur installé via la bibliothèque Steam : mettez-le à jour depuis Steam.",
  gameUpdateHowNexum: "Mettez-le à jour depuis la page Installation de Nexum.",
  modsUpToDate: (count: number) => `Mods à jour (${count} vérifiés).`,
  modUpdates: (count: number, list: string) =>
    `${count} mod(s) ont une mise à jour : ${list}. Mettez-les à jour depuis la page Mods (serveur arrêté).`,
  modsDeprecated: (count: number, list: string) =>
    `${count} mod(s) dépréciés par leur auteur : ${list}.`,

  // Sauvegarde avant mise à jour
  backupNoWorld: "Aucun monde à sauvegarder avant la mise à jour.",
  backupBeforeUpdate: "Sauvegarde du monde avant la mise à jour...",
  backupCreated: (name: string) => `Sauvegarde créée : ${name}`,

  // Sauvegarde d'un serveur lancé
  saveRequested: "Demande de sauvegarde au serveur avant de zipper le monde...",
  saveRequestFailed: (err: string) =>
    `Le serveur n'a pas pu sauvegarder, la sauvegarde contiendra sa dernière sauvegarde automatique : ${err}`,
  saveNotWritten:
    "Le serveur a accepté la demande de sauvegarde mais n'a écrit aucun fichier en 30 s : la sauvegarde contiendra sa dernière sauvegarde automatique.",
  saveStillWriting:
    "Le jeu écrit encore ses fichiers de sauvegarde après 30 s : sauvegarde faite quand même.",
  backupRetryChanged:
    "Le jeu a écrit pendant la création du ZIP : nouvelle tentative.",
  backupChangedDuringZip:
    "Le jeu a encore écrit pendant la création du ZIP : un fichier de la sauvegarde peut être incomplet.",
  backupFromAutosave: (time: string) =>
    `La sauvegarde contient la dernière sauvegarde écrite par le jeu (${time}).`,
  autoBackupFailed: (err: string) =>
    `Échec de la sauvegarde automatique : ${err}`,
  backupRotationSkipped: (err: string) =>
    `Rotation des sauvegardes annulée, aucune sauvegarde supprimée : ${err}`,
  backupRestApiHint:
    "Activez l'API REST (page Config) pour que Nexum fasse sauvegarder le serveur juste avant.",
  backupRconHint:
    "Activez RCON (page Config) pour que Nexum fasse sauvegarder le serveur juste avant.",

  // Redémarrage planifié
  // Annonce envoyée aux joueurs (pas une ligne de log) quand le message du
  // redémarrage planifié est vide. Même texte, avec {minutes}, en
  // placeholder côté renderer (`schedule.messageDefault`).
  restartAnnounce: (minutes: number) =>
    minutes === 1
      ? "Le serveur va redémarrer dans 1 minute"
      : `Le serveur va redémarrer dans ${minutes} minutes`,
  // Idem quand une mise à jour du jeu est trouvée pendant que le serveur tourne.
  updateAnnounce: (minutes: number) =>
    minutes === 1
      ? "Mise à jour du jeu : le serveur va redémarrer dans 1 minute"
      : `Mise à jour du jeu : le serveur va redémarrer dans ${minutes} minutes`,
  restartCountdownStarted: (time: string) =>
    `Redémarrage planifié à ${time} : annonces aux joueurs en cours.`,
  restartCancelled:
    "Redémarrage planifié annulé : le serveur a été arrêté ou relancé entre-temps, ou la planification a changé.",
  updateCountdownStarted: (time: string) =>
    `Mise à jour du jeu : redémarrage à ${time}, annonces aux joueurs en cours.`,
  updateRestartCancelled:
    "Redémarrage pour la mise à jour annulé : le serveur a été arrêté ou relancé entre-temps, ou la vérification a été désactivée.",
  updateRetryPaused: (build: string) =>
    `La mise à jour vers le build ${build} a échoué : pas de nouvel essai automatique pendant que le serveur tourne (il reprendra pour un build plus récent, au redémarrage planifié si « Mettre à jour le jeu au moment du redémarrage » est coché, ou au prochain lancement de Nexum).`,
  updateFoundWhileRunning: (from: string, to: string, minutes: number) =>
    `Mise à jour du jeu disponible (build ${from} → ${to}) : redémarrage dans ${minutes} min.`,
  bulkStepFailed: (reason: string) =>
    `Échec de l'action sur tous les serveurs : ${reason}`,
  // Action groupée de la page Serveurs, dans la session de chaque serveur visé.
  bulkActionStarted: (action: BulkAction) =>
    `Action sur tous les serveurs : ${
      {
        startAll: "démarrer tous les serveurs",
        restartRunning: "redémarrer les serveurs en ligne",
        stopAll: "arrêter tous les serveurs",
        updateStopped: "mettre à jour les serveurs arrêtés",
        stopUpdateRestartAll: "arrêter, mettre à jour et redémarrer tout",
      }[action]
    }.`,
  wildDinosDone:
    "Créatures sauvages renouvelées (DestroyWildDinos) : elles réapparaissent selon les réglages actuels.",
  wildDinosFailed: (reason: string) =>
    `Renouvellement des créatures sauvages impossible : ${reason}`,
  wildDinosNoRcon:
    "Renouvellement des créatures sauvages ignoré : RCON est désactivé.",
  serverApiPlugins: (
    version: string | null,
    loaded: number,
    failed: string[],
  ) =>
    `ServerAPI${version ? ` ${version}` : ""} : ${loaded} plugin${loaded > 1 ? "s" : ""} chargé${loaded > 1 ? "s" : ""}${failed.length > 0 ? `, ${failed.length} en échec : ${failed.join(", ")}. Le détail est dans ShooterGame/Binaries/Win64/logs.` : "."}`,
  serverApiNoReport:
    "ServerAPI n'a pas fini de charger ses plugins après 5 min : voir ses logs dans ShooterGame/Binaries/Win64/logs.",
  // Nom d'un serveur Valheim tant que l'utilisateur n'en a pas choisi
  // (`ServerConfigStore`), visible dans la liste des serveurs du jeu.
  valheimDefaultServerName: "Serveur Valheim - hébergé par Nexum",
  autoUpdateSkippedSteam:
    "Mise à jour automatique ignorée : serveur installé via la bibliothèque Steam, c'est Steam qui le met à jour.",
  autoUpdateSkippedNoSteamCmd:
    "Mise à jour automatique ignorée : SteamCMD n'est pas installé.",
  gameUpToDateRestart: "Jeu à jour : simple redémarrage.",
  updateBackupFailed: (err: string) =>
    `Le serveur a redémarré sur la version installée, sans mise à jour : ${err}`,
  gameUpdated: (from: string, to: string) =>
    `Jeu mis à jour (build ${from} → ${to}).`,
  updateFailed: (err: string) =>
    `Échec de la mise à jour du jeu, le serveur a redémarré sur la version installée : ${err}`,
  scheduledRestartWithUpdate: (from: string, to: string) =>
    `Redémarrage planifié avec mise à jour du jeu (build ${from} → ${to}).`,
  updateCancelledNotStopped: (err: string) =>
    `Mise à jour annulée, le serveur ne s'est pas arrêté : ${err}`,
  startFailedAfterUpdate: (err: string) =>
    `Démarrage impossible après la mise à jour : ${err}`,

  // Fichiers de session (SessionLogStore)
  sessionFileFull: (file: string) =>
    `Taille maximale du fichier atteinte (20 Mo) : la session continue dans ${file}.`,
  sessionContinued: (file: string) =>
    `Suite de la session (fichier précédent : ${file}).`,

  // Journal d'installation (SteamCMD)
  steamCmdAlreadyInstalled: "SteamCMD est déjà installé.",
  steamCmdDownloading: "Téléchargement de SteamCMD...",
  steamCmdExtracting: "Extraction de SteamCMD...",
  steamCmdInstalled: "SteamCMD installé.",
  installingApp: (appId: string | number, path: string) =>
    `Installation de l'application ${appId} dans : ${path}`,
  serverInstalled: "Serveur installé / mis à jour.",
  verifyingFiles: "Vérification des fichiers du serveur (sans mise à jour)…",
  filesIntact: "Fichiers vérifiés : tous les fichiers sont intacts.",
  filesRepaired: (files: number, bytes: number) =>
    `Fichiers vérifiés : ${files} fichier${files > 1 ? "s" : ""} abîmé${files > 1 ? "s" : ""} retéléchargé${files > 1 ? "s" : ""} (${sizeText(bytes, "fr-FR", "Ko", "Mo")}). Le serveur est prêt.`,
  manifestDeniedRetry:
    "Steam refuse la liste des fichiers de la version installée (installée par un autre outil ?). Nouvel essai en vérifiant les fichiers déjà présents : cette fois, c'est plus long.",
};

const EN: typeof FR = {
  adoptedDetected: (pid) => `Existing process detected (PID ${pid}).`,
  adoptedWithLogFile:
    "Server started before Nexum was opened: the rest of the log is read from the game's log file.",
  adoptedNoOutput:
    "Server started before Nexum was opened: its output can't be recovered, only Nexum's lines are recorded for this session.",
  adoptedGone: (pid) => `Adopted process (PID ${pid}) is gone.`,
  starting: (exe) => `Starting server (${exe})...`,
  args: (args) => `Args: ${args}`,
  processStarted: "Process started.",
  exited: (code) => `Server exited with code ${code ?? "?"}.`,
  gameCrashed: (hex, name) =>
    `The game server crashed (${hex}${name ? `, ${name}` : ""}): this is an error in the game itself, not in Nexum. The last lines above show what it was doing.`,
  crashNames: {
    "0xC0000005": "access violation",
    "0xC00000FD": "stack overflow",
    "0xC0000374": "heap corruption",
    "0xC0000409": "fail fast",
  },
  consoleClosed: (hex) =>
    `The server was closed from its console (${hex}: CTRL+C, CTRL+Break or closing the window), not by Nexum.`,
  processError: (msg) => `Process error: ${msg}`,
  launcherExited:
    "The server stopped without Nexum asking it to. ServerAPI doesn't pass on the game's exit code: the stop is treated as a crash.",
  announceSent: (msg) => `Announcement sent: ${msg}`,
  saving: "Saving...",
  saved: "Save complete.",
  shutdownSent: (s) => `Shutdown requested through the API (waiting ${s} s).`,
  rconExitIn: (seconds) => `Stopping through RCON in ${seconds} s...`,
  rconExitSent:
    "Shutdown requested through RCON (DoExit): the server saves the world, then quits.",
  apiUnavailable: (err) => `API unavailable: ${err}`,
  rconUnavailable: (error) => `RCON unavailable: ${error}`,
  notResponding:
    "The process isn't responding, forcing it to stop (taskkill)...",
  waitingGraceful: (s) => `Waiting for a clean shutdown (${s} s)...`,
  forceKill: "Forcing the stop (taskkill)...",
  cpuPriorityNames: {
    low: "Low",
    belowNormal: "Below normal",
    normal: "Normal",
    aboveNormal: "Above normal",
    high: "High",
  },
  processTuningApplied: (priority, cores, processes) =>
    `Processor: ${priority} priority, ${cores === null ? "all cores" : `cores ${cores}`} (${processes} process${processes > 1 ? "es" : ""}).`,
  processTuningReset: (processes) =>
    `Processor: Normal priority and all cores restored (${processes} process${processes > 1 ? "es" : ""}, set earlier by Nexum or another tool).`,
  processTuningFailed: (reason) =>
    `CPU priority and cores not applied (server started as administrator or by another user?): ${reason}`,
  arkProfilesSaved: (count) =>
    `Player profiles backed up: ${count} (unchanged profiles aren't copied again).`,
  arkProfilesFailed: (reason) =>
    `Couldn't back up the player profiles: ${reason}`,
  arkProfileRestored: (name, date, previousKept) =>
    `${name}'s profile restored (version from ${date}).${previousKept ? " The previous profile was backed up." : ""}`,
  arkProfilesAnnounce: "Player profiles backed up.",
  configBackupRestored: (date) =>
    `Game configuration restored (backup from ${date}). The previous configuration was backed up.`,
  secretChanged: "changed",
  configBackupFailed: (reason) =>
    `Couldn't back up the game configuration: ${reason}`,
  arkModsCleaned: (mods, megabytes) =>
    `Mods folder cleaned, ${megabytes.toLocaleString("en-US", { maximumFractionDigits: 1 })} MB freed${mods > 0 ? ` (${mods} mod${mods > 1 ? "s" : ""} not in the list: the server downloads ${mods > 1 ? "them again if they come" : "it again if it comes"} back to the list)` : ""}.`,
  stuckStartKilled: (minutes, attempt, max) =>
    `The server hadn't finished starting after ${minutes} min (no "ready" line in its log): forced stop, restart in 10 s (attempt ${attempt} of ${max}).`,
  stuckStartRestarted: (attempt, max) =>
    `Restarted automatically after a stuck start (attempt ${attempt}/${max}).`,
  ramLimitGaveUp: (limitGb, max, hours) =>
    `Server RAM still above ${limitGb} GB, already restarted ${max} times for it in ${hours} h: no more automatic restart for RAM for a few hours. Look for the cause (mods, memory leak) or raise the limit.`,
  stuckStartGaveUp: (minutes, max) =>
    `The server hadn't finished starting after ${minutes} min, already restarted ${max} times in 30 min: forced stop, no more automatic restart.`,
  ramLimitExceeded: (ramGb, limitGb, warned) =>
    `Server RAM above ${limitGb} GB for 5 minutes (${ramGb.toLocaleString("en-US", { maximumFractionDigits: 1 })} GB): ${warned ? "restarting with player warnings." : "restarting."}`,
  killRequested:
    "Forced stop requested from the Dashboard, without warning or saving.",
  saveNowRequested: "World save requested from the Dashboard...",
  saveNowDone: "World saved.",
  gracefulSignal: (signal: ConsoleSignal) =>
    `Sending a clean stop signal (${signal === "ctrlBreak" ? "CTRL+Break" : "CTRL+C"})...`,
  stoppingAdopted: "Stopping the adopted process...",
  stopping: "Stopping the server...",
  stopRefused: (status, pid) =>
    `Stop refused: the server is not running (status ${status}, PID ${pid ?? "none"}).`,
  stoppingBeforeQuit: "Nexum is quitting: stopping the server cleanly first.",

  activeMods: (count, list) => `Active mods (${count}): ${list}`,
  noActiveMods: "No active mods.",
  autoStarted: "Started automatically when Nexum opened.",
  autoStartFailed: (err) => `Automatic start failed: ${err}`,

  autoRestarting: (seconds, attempt, max) =>
    `Restarting automatically in ${seconds} s (attempt ${attempt}/${max}).`,
  autoRestarted: (attempt, max) =>
    `Restarted automatically after a crash (attempt ${attempt}/${max}).`,
  autoRestartFailed: (err) => `Automatic restart failed: ${err}`,
  autoRestartGaveUp: (max, minutes) =>
    `Automatic restart stopped: ${max} automatic restarts (crash or stuck start) in less than ${minutes} min. Check the logs of the previous sessions, then start the server manually.`,

  gameUpToDate: (build) => `Server up to date (build ${build}).`,
  gameUpdateAvailable: (installed, latest) =>
    `Server update available (installed build ${installed}, latest build ${latest}): players who updated their game won't be able to join. `,
  gameUpdateHowSteam:
    "Server installed through the Steam library: update it from Steam.",
  gameUpdateHowNexum: "Update it from Nexum's Installation page.",
  modsUpToDate: (count) => `Mods up to date (${count} checked).`,
  modUpdates: (count, list) =>
    `${count} mod(s) have an update: ${list}. Update them from the Mods page (server stopped).`,
  modsDeprecated: (count, list) =>
    `${count} mod(s) deprecated by their author: ${list}.`,

  backupNoWorld: "No world to back up before the update.",
  backupBeforeUpdate: "Backing up the world before the update...",
  backupCreated: (name) => `Backup created: ${name}`,

  saveRequested: "Asking the server to save before zipping the world...",
  saveRequestFailed: (err) =>
    `The server could not save, the backup will contain its last autosave: ${err}`,
  saveNotWritten:
    "The server accepted the save request but wrote no file within 30 s: the backup will contain its last autosave.",
  saveStillWriting:
    "The game was still writing its save files after 30 s: backed up anyway.",
  backupRetryChanged:
    "The game wrote while the ZIP was being created: retrying.",
  backupChangedDuringZip:
    "The game wrote again while the ZIP was being created: a file in the backup may be incomplete.",
  backupFromAutosave: (time) =>
    `The backup contains the last save written by the game (${time}).`,
  autoBackupFailed: (err) => `Automatic backup failed: ${err}`,
  backupRotationSkipped: (err) =>
    `Backup rotation skipped, no backup deleted: ${err}`,
  backupRestApiHint:
    "Enable the REST API (Config page) so Nexum makes the server save right before.",
  backupRconHint:
    "Enable RCON (Config page) so Nexum makes the server save right before.",

  restartAnnounce: (minutes) =>
    minutes === 1
      ? "The server will restart in 1 minute"
      : `The server will restart in ${minutes} minutes`,
  updateAnnounce: (minutes) =>
    minutes === 1
      ? "Game update: the server will restart in 1 minute"
      : `Game update: the server will restart in ${minutes} minutes`,
  restartCountdownStarted: (time) =>
    `Scheduled restart at ${time}: warning players.`,
  restartCancelled:
    "Scheduled restart cancelled: the server was stopped or restarted in the meantime, or the schedule changed.",
  updateCountdownStarted: (time) =>
    `Game update: restart at ${time}, warning players.`,
  updateRestartCancelled:
    "Restart for the update cancelled: the server was stopped or restarted in the meantime, or the check was turned off.",
  updateRetryPaused: (build) =>
    `The update to build ${build} failed: no new automatic attempt while the server runs (it resumes for a newer build, at the scheduled restart if "Update the game at restart time" is on, or the next time Nexum starts).`,
  updateFoundWhileRunning: (from, to, minutes) =>
    `Game update available (build ${from} → ${to}): restarting in ${minutes} min.`,
  bulkStepFailed: (reason) => `Action on all servers failed: ${reason}`,
  bulkActionStarted: (action) =>
    `Action on all servers: ${
      {
        startAll: "start all servers",
        restartRunning: "restart running servers",
        stopAll: "stop all servers",
        updateStopped: "update stopped servers",
        stopUpdateRestartAll: "stop, update and restart all",
      }[action]
    }.`,
  wildDinosDone:
    "Wild creatures renewed (DestroyWildDinos): they respawn with the current settings.",
  wildDinosFailed: (reason) => `Couldn't renew the wild creatures: ${reason}`,
  wildDinosNoRcon: "Wild creatures not renewed: RCON is disabled.",
  serverApiPlugins: (version, loaded, failed) =>
    `ServerAPI${version ? ` ${version}` : ""}: ${loaded} plugin${loaded === 1 ? "" : "s"} loaded${failed.length > 0 ? `, ${failed.length} failed: ${failed.join(", ")}. Details are in ShooterGame/Binaries/Win64/logs.` : "."}`,
  serverApiNoReport:
    "ServerAPI hadn't finished loading its plugins after 5 min: see its logs in ShooterGame/Binaries/Win64/logs.",
  valheimDefaultServerName: "Valheim Server - hosted by Nexum",
  autoUpdateSkippedSteam:
    "Automatic update skipped: the server was installed through the Steam library, Steam updates it.",
  autoUpdateSkippedNoSteamCmd:
    "Automatic update skipped: SteamCMD is not installed.",
  gameUpToDateRestart: "Game up to date: plain restart.",
  updateBackupFailed: (err) =>
    `The server restarted on the installed version, without updating: ${err}`,
  gameUpdated: (from, to) => `Game updated (build ${from} → ${to}).`,
  updateFailed: (err) =>
    `Game update failed, the server restarted on the installed version: ${err}`,
  scheduledRestartWithUpdate: (from, to) =>
    `Scheduled restart with a game update (build ${from} → ${to}).`,
  updateCancelledNotStopped: (err) =>
    `Update cancelled, the server didn't stop: ${err}`,
  startFailedAfterUpdate: (err) => `Couldn't start after the update: ${err}`,

  sessionFileFull: (file) =>
    `Maximum file size reached (20 MB): the session continues in ${file}.`,
  sessionContinued: (file) => `Session continued (previous file: ${file}).`,

  steamCmdAlreadyInstalled: "SteamCMD already installed.",
  steamCmdDownloading: "Downloading SteamCMD...",
  steamCmdExtracting: "Extracting SteamCMD...",
  steamCmdInstalled: "SteamCMD installed successfully.",
  installingApp: (appId, path) => `Installing app ${appId} to: ${path}`,
  serverInstalled: "Server installed/updated successfully!",
  verifyingFiles: "Verifying the server files (no update)…",
  filesIntact: "Files verified: all files are intact.",
  filesRepaired: (files, bytes) =>
    `Files verified: ${files} damaged file${files > 1 ? "s" : ""} downloaded again (${sizeText(bytes, "en-US", "KB", "MB")}). The server is ready.`,
  manifestDeniedRetry:
    "Steam refuses the file list of the installed version (installed by another tool?). Trying again by checking the files already there: this takes longer.",
};

/** Textes dans la langue courante de l'interface. */
export function lt(): typeof FR {
  return getLanguage() === "en" ? EN : FR;
}

/** Un texte dans toutes les langues (reconnaître une valeur par défaut). */
export function inAllLanguages<Key extends keyof typeof FR>(
  key: Key,
): (typeof FR)[Key][] {
  return [FR[key], EN[key]];
}

/**
 * Fin du processus du serveur. Un processus Windows tué par une exception
 * sort avec un code NTSTATUS (3221225477 = 0xC0000005) : il est affiché en
 * hexadécimal et nommé, pour qu'on voie tout de suite que c'est le jeu qui a
 * planté, pas Nexum. Exception : 0xC000013A (STATUS_CONTROL_C_EXIT) n'est
 * pas un plantage, c'est la console du jeu qui a été fermée (Dragonwilds :
 * CTRL+Pause ou fermeture de la fenêtre).
 */
export function exitText(code: number | null, crashed: boolean): string {
  const t = lt();
  if (!crashed || code === null || code < 0xc0000000) return t.exited(code);
  const hex = `0x${code.toString(16).toUpperCase()}`;
  if (hex === "0xC000013A") return t.consoleClosed(hex);
  return t.gameCrashed(hex, t.crashNames[hex] ?? null);
}

/** Ligne de log de Nexum (préfixe `[Manager]`, non traduit). */
export function managerLine(text: string): string {
  return `[Manager] ${text}`;
}
