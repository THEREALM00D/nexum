// Types partagés entre main, preload et renderer.
// Tout ce qui transite via IPC doit avoir le même type des deux côtés.

import type { ARK_COPY_PARTS } from "./arkCopy";
import type { ARMA_REFORGER_MOD_CATEGORIES } from "./armaReforgerMods";

// --- Serveurs ---
export type GameType =
  | "palworld"
  | "valheim"
  | "astroneer"
  | "dragonwilds"
  | "enshrouded"
  | "ark"
  | "armareforger";

export interface Server {
  id: string;
  name: string;
  gameType: GameType;
  path: string;
  color: string | null;
  createdAt: number;
  // Démarré automatiquement à l'ouverture de Nexum (cf. autoStartServers)
  autoStart?: boolean;
  // Relancé automatiquement après un plantage (cf. server/crashRestart.ts)
  autoRestart?: boolean;
  // Tué et relancé s'il n'est pas prêt après ce nombre de minutes (jeux
  // avec une ligne « prêt », cf. server/stuckStartWatch.ts). Absent : non.
  stuckStartMinutes?: number;
  // Redémarré (avec annonces) quand sa RAM reste au-dessus, en Go
  // (cf. monitor/ramWatch.ts). Absent : non.
  ramLimitGb?: number;
  // Priorité du processeur et cœurs, appliqués au démarrage et à l'adoption
  // (cf. server/processTuning.ts). Absents : Normale, tous les cœurs.
  cpuPriority?: CpuPriority;
  cpuCores?: number[];
  // Masqué du sélecteur de la Sidebar (affichage seulement : il tourne et
  // garde ses tâches). Absent : visible. Pas emporté vers un autre PC.
  hidden?: boolean;
}

/** Priorité du processeur d'un serveur (`PriorityClass` de Windows). */
export type CpuPriority =
  "low" | "belowNormal" | "normal" | "aboveNormal" | "high";

// « Lancer Nexum au démarrage de Windows » — `supported` faux en dev
export interface LaunchAtLoginState {
  supported: boolean;
  enabled: boolean;
}

/** « Garder Nexum dans la zone de notification » : app installée seulement. */
export type CloseToTrayState = LaunchAtLoginState;

/** Nexum lancé depuis les sources (ni app installée, ni build QA). */
export interface DevInstance {
  /** Dossier de données ouvert. */
  dataDir: string;
  /** Ce dossier est celui de l'app installée : vrais serveurs et réglages. */
  installedAppData: boolean;
}

// Configuration par-serveur (launch args, backup, restart) — stockée séparément
// de `Server` pour garder le type Server simple et pouvoir hot-reload la config
// sans toucher au serveur lui-même.
export interface ServerConfig {
  launchArgs: LaunchArgsConfig;
  valheimConfig: ValheimLaunchConfig;
  astroneerConfig: AstroneerLaunchConfig;
  dragonwildsConfig: DragonwildsLaunchConfig;
  enshroudedConfig: EnshroudedLaunchConfig;
  arkConfig: ArkLaunchConfig;
  armaReforgerConfig: ArmaReforgerLaunchConfig;
  backup: BackupConfig;
  restart: RestartConfig;
  /** ARK seulement : sauvegarde des profils des joueurs. */
  arkProfileBackup: ArkProfileBackupConfig;
  /** Fichiers de config du jeu (onglet Configuration des Sauvegardes). */
  configBackup: ConfigBackupSettings;
}

// Payload émis par le main vers le renderer pour chaque ligne de log
// produite par un serveur. Inclut le `serverId` pour permettre au renderer
// de filtrer/agréger les logs multi-serveurs (Phase 5).
export interface ServerLogEvent {
  serverId: string;
  line: string;
}

/**
 * Fichier de log d'une session de serveur (démarrage → arrêt), conservé sur
 * disque (`{userData}/servers/<id>/logs/`).
 */
export interface LogSession {
  /** Nom du fichier, ex. `2026-10-07_14-32-05.log` (identifiant de la session). */
  name: string;
  startedAt: number;
  sizeBytes: number;
  /** Le serveur s'est arrêté seul avec une erreur (fichier `.crashed.log`). */
  crashed: boolean;
  /** Session en cours (le serveur tourne encore). */
  current: boolean;
}

export interface SystemStats {
  cpu: number; // %
  ram: number; // %
  ramUsed: number; // GB
  ramTotal: number; // GB
  ramUsedByGame: number; // GB
  serverUptime: number; // seconds
  uptime: number; // seconds
}

/** Redémarrage décidé par Nexum : la courbe de RAM continue avec un repère. */
export type RamRestartCause =
  "ramLimit" | "crash" | "stuckStart" | "scheduled" | "update";

export interface RamRestart {
  at: number;
  cause: RamRestartCause;
}

/** RAM d'un serveur depuis son démarrage (gardée en mémoire par le main). */
export interface RamHistory {
  startedAt: number;
  /** Heure de la dernière lecture. */
  lastAt: number;
  /** Vide : démarré, pas encore mesuré. */
  points: { at: number; ramGb: number }[];
  restarts: RamRestart[];
  /** Début de la courbe oublié (plus de 7 jours). */
  truncated: boolean;
  peakGb: number;
  averageGb: number;
}

export type ServerStatus =
  "stopped" | "starting" | "running" | "stopping" | "crashed";

// --- Palworld REST API ---
export interface PalServerInfo {
  version: string;
  servername: string;
  description: string;
  worldguid: string;
}

export interface PalPlayer {
  name: string;
  accountName: string;
  playerId: string;
  userId: string;
  ip: string;
  ping: number;
  location_x: number;
  location_y: number;
  level: number;
  building_count: number;
}

export interface PalMetrics {
  serverfps: number;
  currentplayernum: number;
  serverframetime: number;
  maxplayernum: number;
  uptime: number;
  basecampnum: number;
  days: number;
}

// --- Backups ---
export interface BackupEntry {
  name: string;
  path: string;
  size: number;
  createdAt: number;
  /** Faite automatiquement avant une mise à jour du jeu ou des mods. */
  beforeUpdate: boolean;
  /** Verrouillée : jamais supprimée par la rotation ni par le bouton Supprimer. */
  locked: boolean;
  /** Note de l'utilisateur, seulement sur une sauvegarde verrouillée ("" sinon). */
  note: string;
}

/**
 * Dossier de données hors du monde, sauvegardé avec lui
 * (`src/main/games/saveData.ts`). Sert aussi de nom dans le ZIP.
 */
export type ExtraSaveFolderKey =
  "enfusionDatabase" | "arkModSaves" | "valheimPlusData";

export interface ExtraSaveFolderInfo {
  key: ExtraSaveFolderKey;
  path: string;
}

/** Avant de restaurer : ce qu'une sauvegarde ne remettra pas en état. */
export interface BackupRestoreInfo {
  /**
   * Dossiers présents sur le disque mais absents de la sauvegarde (faite
   * avant leur prise en charge) : laissés tels quels.
   */
  missing: ExtraSaveFolderInfo[];
}

export interface BackupConfig {
  backupDir: string;
  backupKeep: number;
  backupIntervalMinutes: number;
  /** Sauvegarde du monde avant chaque mise à jour du jeu ou des mods. */
  backupBeforeUpdate: boolean;
}

/** Sauvegarde des fichiers de config du jeu (`ServerConfig.configBackup`). */
export interface ConfigBackupSettings {
  /** 0 = pas de copie à intervalle. */
  intervalMinutes: number;
  keep: number;
  /** Copie avant que Nexum écrive un fichier de config. */
  beforeSave: boolean;
  /** Copie juste avant chaque démarrage du serveur. */
  beforeStart: boolean;
}

export type ConfigBackupReason =
  "manual" | "interval" | "beforeSave" | "beforeStart" | "beforeRestore";

export interface ConfigBackupEntry {
  /** Nom du dossier de la copie. */
  id: string;
  createdAt: number;
  reason: ConfigBackupReason;
  /** Fichiers de la copie (clés de `getGameTransferFiles`, chemins relatifs dans un dossier). */
  files: string[];
  /** Fichiers différents de la copie précédente (tous pour la plus ancienne). */
  changed: string[];
  size: number;
}

/** Un fichier comparé : texte de la copie et texte actuel, mots de passe masqués. null = absent. */
export interface ConfigFileDiff {
  file: string;
  backup: string | null;
  current: string | null;
  /** Trop gros ou binaire : pas de comparaison ligne à ligne. */
  tooLarge: boolean;
}

/**
 * Sauvegarde des profils des joueurs ARK (`.arkprofile`), à part du monde.
 * Clé à part de `BackupConfig` : la page Monde renvoie toute sa config.
 */
export interface ArkProfileBackupConfig {
  /** 0 = désactivée. */
  intervalMinutes: number;
  /** Versions gardées par joueur. */
  keep: number;
  /** Message dans le chat (RCON) après une sauvegarde. */
  announce: boolean;
}

export interface ArkProfileVersion {
  /** Nom du dossier de la version (`YYYY-MM-DD_HH-MM-SS`). */
  id: string;
  createdAt: number;
  size: number;
}

export interface ArkProfilePlayer {
  eosId: string;
  /** Nom du joueur lu dans le profil, null si illisible. */
  playerName: string | null;
  /** Nom du survivant. */
  characterName: string | null;
  /** Plus récente d'abord. */
  versions: ArkProfileVersion[];
}

// --- Commandes du Dashboard (menu « ⋯ ») ---
/** Pourquoi une commande d'administration n'est pas disponible. */
export type RemoteAdminUnavailable =
  "noCommand" | "restApiDisabled" | "rconDisabled";

export interface AdminCapabilities {
  /** Sauvegarder maintenant : null si disponible, sinon la raison. */
  save: RemoteAdminUnavailable | null;
  /** Envoyer un message aux joueurs : null si disponible. */
  announce: RemoteAdminUnavailable | null;
  /** Le chat du jeu n'affiche pas les accents : Nexum les retire. */
  asciiChat: boolean;
  /** Joueurs connectés, null si le jeu ne les donne pas. */
  players: number | null;
}

// --- Actions groupées (page Serveurs) ---
export type BulkAction =
  | "startAll"
  | "restartRunning"
  | "stopAll"
  | "updateStopped"
  | "stopUpdateRestartAll";

export type BulkStepState =
  "waiting" | "running" | "done" | "failed" | "skipped";

/** Étape en cours d'un serveur (texte traduit par le renderer). */
export type BulkPhase =
  "warning" | "stopping" | "checking" | "updating" | "starting";

/** Issue d'un serveur traité. */
export type BulkOutcome =
  | "started"
  | "stopped"
  | "restarted"
  | "updated"
  | "updatedRestarted"
  | "upToDate"
  | "upToDateRestarted"
  | "steamLibrary"
  | "noSteamCmd"
  | "updateUnknown"
  | "alreadyRunning"
  | "notRunning"
  | "busy";

export interface BulkStep {
  serverId: string;
  /** Lancé au départ de l'action : décide de ce qui lui est fait. */
  wasRunning: boolean;
  state: BulkStepState;
  phase?: BulkPhase;
  outcome?: BulkOutcome;
  /** Erreur codée (`AppError`) d'un échec. */
  error?: string;
  /** Avancée de SteamCMD (0-100), absente si inconnue. */
  percent?: number;
  /** Build installé par la mise à jour. */
  build?: string;
}

export interface BulkRun {
  action: BulkAction;
  warnPlayers: boolean;
  steps: BulkStep[];
  /** « Arrêter après ce serveur » demandé : les suivants seront `skipped`. */
  stopAfterCurrent: boolean;
  finished: boolean;
}

/** Joueurs connectés d'un serveur lancé ; `count` null sans source de joueurs. */
export interface OnlinePlayers {
  serverId: string;
  count: number | null;
}

// --- Scheduler ---
/** Heures fixes (avec jours de la semaine) ou toutes les X heures. */
export type RestartMode = "times" | "interval";

/** Renouvellement des créatures sauvages d'ARK (`DestroyWildDinos`, RCON). */
export interface WildDinosConfig {
  /** Après chaque démarrage du serveur. */
  afterStart: boolean;
  /** Pendant que le serveur tourne, toutes les `everyHours` heures. */
  repeat: boolean;
  everyHours: number;
}

export interface RestartConfig {
  /** Redémarrage planifié (heures fixes ou intervalle). */
  enabled: boolean;
  mode: RestartMode;
  /** Heures d'arrêt `HH:MM` (24 h), triées, mode `times`. */
  times: string[];
  /** Jours du mode `times` : 0 = dimanche … 6 = samedi (`Date.getDay`). */
  weekdays: number[];
  /** Mode `interval` : un arrêt toutes les `intervalHours` heures depuis `intervalStart`. */
  intervalHours: number;
  intervalStart: string;
  /** Annonces aux joueurs, en minutes avant l'arrêt, de la plus longue à la plus courte. */
  warnings: number[];
  /** Vide : message par défaut dans la langue de Nexum au moment de l'envoi. */
  message: string;
  /** Met le jeu à jour (SteamCMD) au moment du redémarrage s'il y a une mise à jour. */
  updateGame: boolean;
  /** Vérifie les mises à jour pendant que le serveur tourne (indépendant de `enabled`). */
  checkUpdates: boolean;
  checkUpdatesHours: number;
  /** Mise à jour trouvée : délai avant l'arrêt, en minutes. */
  updateWarningMinutes: number;
  /** ARK seulement, ignoré par les autres jeux. */
  wildDinos: WildDinosConfig;
}

// --- Firewall ---
// Règle de pare-feu nommée, pour les opérations groupées (une seule invite UAC)
export interface FirewallNamedRule {
  name: string;
  port: number;
  protocol: "TCP" | "UDP";
  /**
   * Ancien nom sans port (Palworld, Valheim, Astroneer) : une règle à ce nom
   * ne compte que si elle ouvre ce port, et l'application la remplace.
   */
  legacyName?: string;
  /**
   * Port d'administration (RCON, REST) : le bloquer n'empêche pas les joueurs
   * de rejoindre, et peut être voulu.
   */
  adminOnly?: boolean;
}

export interface FirewallRuleStatus extends FirewallNamedRule {
  active: boolean;
}

export type FirewallProfile = "domain" | "private" | "public";

/**
 * Port d'une règle de Nexum d'après TOUTES les règles du pare-feu :
 * `ruleName` = celle qui l'ouvre ou le bloque.
 */
export interface FirewallPortState {
  state: "open" | "blocked" | "closed";
  ruleName?: string;
}

/** Règle entrante que Nexum n'a pas créée (doublons et paire TCP + UDP réunis). */
export interface ExistingFirewallRule {
  /**
   * GUID des règles Windows de la ligne : c'est par lui qu'on supprime. Vide :
   * règle nommée par un script, à supprimer dans Windows.
   */
  ids: string[];
  name: string;
  action: "allow" | "block";
  enabled: boolean;
  protocols: ("TCP" | "UDP")[];
  /** « 7777-7816 », « 8211, 27015 » ; vide : tous les ports. */
  ports: string;
  program: string | null;
  /** Le programme n'existe plus (faux si son disque est absent). */
  programMissing: boolean;
  /** Profils de la règle s'ils ne couvrent pas le réseau actuel, sinon null. */
  limitedProfiles: FirewallProfile[] | null;
  /** Limitée à certaines adresses, interfaces ou utilisateurs. */
  addressLimited: boolean;
  /** Bloque un port dont les joueurs ont besoin, sur le réseau actuel. */
  blocksServer: boolean;
  /** Ouvre aussi des ports que les règles de Nexum n'ouvriront pas. */
  opensOtherPorts: boolean;
  /** Noms des autres serveurs de Nexum que la règle concerne aussi. */
  otherServers: string[];
  /** Cochée d'office pour « Remplacer ». */
  preselected: boolean;
}

export interface ExistingFirewallScan {
  /** Même ordre que les règles reçues. */
  ports: FirewallPortState[];
  serverRules: ExistingFirewallRule[];
  /** Règles visant une autre copie de l'exécutable du jeu, hors de Nexum. */
  otherCopies: ExistingFirewallRule[];
}

// --- Update check ---
/** « Vérifier les fichiers » (page Installation). */
export interface VerifyFilesResult {
  success: boolean;
  error?: string;
  /** Fichiers abîmés retéléchargés (0 : tout était intact). */
  repairedFiles?: number;
  repairedBytes?: number;
}

export interface UpdateCheckResult {
  upToDate: boolean;
  installedBuild: string | null;
  requiredBuild: string | null;
  /** Installé via la bibliothèque Steam : c'est Steam qui le met à jour. */
  steamLibrary: boolean;
}

/**
 * Envoyé au renderer (`server:gameUpdateAvailable`) quand la vérification
 * faite au démarrage d'un serveur trouve une version plus récente du jeu.
 */
export interface GameUpdateNotice {
  serverId: string;
  installedBuild: string;
  latestBuild: string;
  steamLibrary: boolean;
}

/** Mods Valheim à mettre à jour, trouvés au démarrage du serveur. */
export interface ModUpdateNotice {
  serverId: string;
  /** Mods actifs avec une version plus récente. */
  updates: number;
  /** Mods actifs dépréciés par leur auteur sur leur registre. */
  deprecated: number;
}

/**
 * Ce que la surveillance d'un serveur a fait seule (démarrage bloqué,
 * RAM), gardé dans le main jusqu'à ce que le Dashboard le masque.
 */
export interface WatchdogEvent {
  serverId: string;
  kind: "stuckStart" | "stuckGaveUp" | "ramLimit" | "ramGaveUp";
  at: number;
  /** Minutes sans ligne « prêt » (démarrage bloqué). */
  minutes?: number;
  attempt?: number;
  maxAttempts?: number;
  ramGb?: number;
  limitGb?: number;
  /** RAM : joueurs prévenus avant l'arrêt (le jeu sait annoncer). */
  playersWarned?: boolean;
}

/**
 * Envoyé au renderer (`server:autoRestartGaveUp`) quand la relance après un
 * plantage abandonne (`crashRestart.ts`).
 */

export interface AutoRestartGaveUpNotice {
  serverId: string;
  /** Plantages comptés dans la fenêtre. */
  crashes: number;
  /** Durée de la fenêtre, en minutes. */
  minutes: number;
}

/**
 * Envoyé au renderer (`server:autoStartFailed`) quand un démarrage que Nexum
 * a tenté seul échoue : démarrage auto à l'ouverture ou relance après un
 * plantage (`server/serverAlerts.ts`).
 */
export interface AutoStartFailedNotice {
  serverId: string;
  kind: "autoStart" | "crashRestart" | "stuckRestart";
  /** Erreur telle que renvoyée par `startServer` (codée, traduite par le renderer). */
  error: string;
}

/** Infos pour rejoindre un serveur (carte « Rejoindre le serveur »). */
export interface JoinInfo {
  /** IPv4 de ce PC sur le réseau local, pour les joueurs du même réseau. */
  localIp: string | null;
  /** Port de jeu à donner aux joueurs. */
  port: number;
  /** Port(s) UDP à rediriger sur la box, ex. "2456-2458". */
  portRange: string;
  /** Valheim lancé avec -crossplay : on rejoint aussi par code. */
  crossplay: boolean;
  /** Arma Reforger : « Direct Join Code » du log, à saisir dans le jeu. */
  directJoin?: boolean;
  /** Nom à chercher dans la liste des mondes du jeu (Dragonwilds). */
  searchName?: string;
}

// --- Mise à jour de Nexum lui-même (electron-updater, releases GitHub) ---
/** Cause d'une erreur de mise à jour, traduite côté renderer. */
export type AppUpdateErrorKind =
  "network" | "rateLimit" | "timeout" | "unknown";

export type AppUpdateStatus =
  /** Aucune vérification encore faite depuis le lancement. */
  | { state: "idle" }
  | { state: "checking" }
  /** Dernière vérification : déjà à la dernière version (`checkedAt` = timestamp ms). */
  | { state: "upToDate"; checkedAt: number }
  | { state: "available"; version: string }
  | { state: "downloading"; percent: number }
  | { state: "downloaded"; version: string }
  | { state: "error"; kind: AppUpdateErrorKind; message: string }
  /** Fichiers de la release pas encore tous en ligne (déploiement en cours côté GitHub Actions) — pas une vraie erreur. */
  | { state: "unavailable" }
  /** `yarn dev` : pas d'app-update.yml packagé, la vérification est impossible. */
  | { state: "devMode" };

// --- Arguments de lancement (tous les jeux, catalogue dans launchArguments.ts) ---
/** Ligne perso : décochée, elle reste dans la liste mais n'est pas envoyée. */
export interface CustomLaunchArg {
  value: string;
  enabled: boolean;
}

export interface LaunchArguments {
  /** Arguments connus cochés : id → valeur ("" pour un drapeau). */
  known: Record<string, string>;
  custom: CustomLaunchArg[];
}

// --- Launch arguments (PalServer.exe) ---
export interface LaunchArgsConfig {
  launchArguments: LaunchArguments;
}

// --- Launch arguments (valheim_server.exe) ---
// Valeurs validées contre le manuel officiel "Valheim Dedicated Server
// Instruction Manual" (Iron Gate) — Valheim ignore silencieusement toute
// valeur -modifier non reconnue (pas d'erreur, pas de log), donc une valeur
// inventée ici se traduirait par un modificateur qui ne s'applique jamais.
export interface ValheimModifiers {
  combat: "veryhard" | "hard" | "easy" | "veryeasy" | "";
  deathpenalty: "hardcore" | "hard" | "easy" | "veryeasy" | "casual" | "";
  resources: "most" | "muchmore" | "more" | "less" | "muchless" | "";
  raids: "muchmore" | "more" | "less" | "muchless" | "none" | "";
  portals: "veryhard" | "hard" | "casual" | "";
}

// Monde Valheim détecté sur disque (dossier worlds_local) — utilisé pour
// proposer les mondes déjà existants (import d'un serveur déjà installé)
// au lieu de retaper le nom exact à la main.
export interface ValheimWorldInfo {
  name: string;
  lastModified: number;
}

export interface ValheimLaunchConfig {
  name: string;
  world: string;
  password: string;
  port: number;
  public: boolean;
  savedir: string;
  crossplay: boolean;
  logFile: string;
  launchArguments: LaunchArguments;
  worldSeed: string;
  worldSize: "small" | "medium" | "large" | "yolo" | "";
  // -preset : force le reset de TOUS les modificateurs d'un monde existant
  // ("Setting a preset will overwrite any other previous modifiers" — manuel
  // officiel), contrairement à un -modifier individuel vide qui n'écrase pas
  // ce qui est déjà persisté dans le monde. C'est le seul moyen documenté de
  // revenir à "Normal" sur un monde qui a déjà des modificateurs appliqués.
  modifierPreset:
    | "Normal"
    | "Casual"
    | "Easy"
    | "Hard"
    | "Hardcore"
    | "Immersive"
    | "Hammer"
    | "";
  modifiers: ValheimModifiers;
  // Base URL du plugin BepInEx Odin-Eye (ex: "http://127.0.0.1:21618"),
  // configurée manuellement par l'utilisateur (HttpServerAddress dans
  // org.bepinex.plugins.odineye.cfg). Vide = suivi des joueurs désactivé.
  odinEyeUrl: string;
}

// --- Odin-Eye REST API (plugin BepInEx tiers, Valheim) ---
// Pas d'authentification à ce jour côté plugin — ne jamais exposer ce port
// publiquement (même logique que l'avertissement Palworld).
// Forme réelle du plugin v1.0.0.0 (champs en PascalCase, IDs en chaînes, ex:
// SteamId "Steam_7656119…") — la doc en ligne montre du camelCase et des
// nombres, qui ne correspondent pas à ce que le plugin renvoie.
export interface OdinEyePlayer {
  Id: string;
  CharacterId: string;
  SteamId: string;
  Name: string;
  Health: number;
  MaxHealth: number;
  Stamina: number;
}

// --- Launch arguments (AstroServer.exe) ---
// Astroneer se configure quasi entièrement via Engine.ini / AstroServerSettings.ini
// (voir AstroneerSettings ci-dessous) : seulement les arguments, comme les autres jeux.
export interface AstroneerLaunchConfig {
  launchArguments: LaunchArguments;
}

// --- Config INI Astroneer (Engine.ini + AstroServerSettings.ini fusionnés) ---
export type AstroneerSettings = Record<string, string | number | boolean>;

// --- Erreurs du main traduites côté renderer ---
// Le main renvoie `@app:{"code":…,"params":…}` (main/utils/appError.ts), le
// renderer l'affiche dans la langue de l'UI (renderer/src/utils/appErrorMessage.ts,
// textes dans i18n/__i18n__ → `appErrors`).
export type AppErrorCode =
  | "NO_SERVER_PATH"
  // Serveurs et processus
  | "NO_ACTIVE_SERVER"
  | "SERVER_NOT_FOUND"
  | "UNKNOWN_GAME"
  | "SERVER_ALREADY_RUNNING"
  | "SERVER_NOT_RUNNING"
  | "SERVER_EXE_NOT_FOUND"
  | "SERVER_STOP_TIMEOUT"
  | "BULK_ACTION_RUNNING"
  | "REMOTE_ADMIN_UNAVAILABLE"
  // Sauvegardes
  | "STOP_BEFORE_RESTORE"
  | "RESTORE_FOLDER_IN_USE"
  | "BACKUP_SOURCE_NOT_FOUND"
  | "BACKUP_TIMEOUT"
  | "BACKUP_FILE_NOT_FOUND"
  | "BACKUP_CORRUPTED"
  | "BACKUP_LOCKED"
  | "BACKUP_LOCKS_UNREADABLE"
  // Palworld (API REST)
  | "PAL_API_DISABLED"
  | "PAL_API_HTTP"
  | "PAL_API_TIMEOUT"
  | "PAL_API_UNREACHABLE"
  // RCON (ARK: Survival Ascended)
  | "RCON_AUTH_FAILED"
  | "RCON_TIMEOUT"
  | "RCON_UNREACHABLE"
  | "ARK_MAP_INVALID"
  | "ARK_PORTS_SAME"
  | "ARK_SAVE_DIR_INVALID"
  | "ARK_MAX_PLAYERS_INVALID"
  | "ARK_MOD_ID_INVALID"
  | "ARK_MOD_NOT_FOUND"
  | "ARK_MOD_DUPLICATE"
  | "ARK_SETTING_INVALID"
  | "LAUNCH_ARGUMENTS_INVALID"
  | "ARK_SETTING_UNKNOWN"
  | "ARK_PROFILE_SERVER_RUNNING"
  | "ARK_PROFILE_NOT_FOUND"
  | "ARK_PROFILE_COPY_FAILED"
  | "ARK_PROFILE_READ_FAILED"
  | "ARK_MODS_SERVER_RUNNING"
  | "ARK_COPY_FOLDER_RUNNING"
  | "ARK_COPY_NO_CONFIG"
  | "CONFIG_BACKUP_SERVER_RUNNING"
  | "CONFIG_BACKUP_NOT_FOUND"
  | "CONFIG_BACKUP_FAILED"
  | "CONFIG_RESTORE_FAILED"
  | "STEAMCMD_VERIFY_SERVER_RUNNING"
  | "STEAMCMD_VERIFY_UPDATE_AVAILABLE"
  | "STEAMCMD_VERIFY_STEAM_LIBRARY"
  | "STEAMCMD_VERIFY_VERSION_UNKNOWN"
  | "STEAMCMD_VERIFY_IN_PROGRESS"
  | "ARK_MODS_CLEAN_FAILED"
  | "CURSEFORGE_UNAVAILABLE"
  | "CURSEFORGE_FORBIDDEN"
  // Réseau / téléchargements (registres de mods, SteamCMD, IP publique)
  | "NETWORK_ERROR"
  | "HTTP_ERROR"
  | "INVALID_RESPONSE"
  | "TOO_MANY_REDIRECTS"
  | "DOWNLOAD_TIMEOUT"
  | "PUBLIC_IP_FAILED"
  | "STEAMCMD_FAILED"
  | "STEAMCMD_OLD_BUILD_DENIED"
  | "STEAMCMD_EXTRACT_FAILED"
  // Fichiers
  | "FILE_NOT_FOUND"
  | "ZIP_SYMLINK_REFUSED"
  | "INVALID_FILE_NAME"
  | "FOLDER_OPEN_FAILED"
  | "SERVER_FOLDER_NOT_FOUND"
  // Mods Valheim
  | "MOD_NOT_FOUND"
  | "MOD_CODE_INVALID"
  | "MOD_FILES_IN_USE"
  | "MOD_DOWNLOAD_NOT_HTTPS"
  | "BEPINEX_VERSION_UNAVAILABLE"
  | "BEPINEX_ZIP_INVALID"
  | "PROFILE_NO_R2X"
  | "PROFILE_EMPTY"
  | "PROFILE_UNRESOLVED"
  | "PROFILE_UNEXPECTED_RESPONSE"
  | "PROFILE_INVALID_CODE"
  | "PROFILE_UNKNOWN_FORMAT"
  | "MODPACK_NO_MODS"
  | "MODPACK_NO_CODE"
  | "PORT_CONFLICT"
  | "VALHEIM_PASSWORD_IN_NAME"
  | "VALHEIM_PASSWORD_TOO_SHORT"
  | "DW_OWNER_ID_MISSING"
  | "DW_OWNER_ID_INVALID"
  | "CONFIG_LOCKED"
  | "PORT_INVALID"
  | "PORTS_SAME"
  | "STOP_BEFORE_WORLD_CHANGE"
  | "WORLD_NOT_FOUND"
  | "NOT_A_WORLD_SAVE"
  | "BACKUP_BEFORE_UPDATE_FAILED"
  | "ODIN_EYE_NO_URL"
  | "ODIN_EYE_INVALID_URL"
  | "ODIN_EYE_UNREACHABLE"
  | "ODIN_EYE_TIMEOUT"
  | "ODIN_EYE_HTTP"
  | "ODIN_EYE_NO_ENDPOINT"
  | "ENSHROUDED_CONFIG_INVALID"
  | "ENSHROUDED_GROUP_INVALID"
  | "ENSHROUDED_SLOTS_INVALID"
  | "ARMA_REFORGER_CONFIG_INVALID"
  | "ARMA_REFORGER_SCENARIO_INVALID"
  | "ARMA_REFORGER_PLAYERS_INVALID"
  | "ARMA_REFORGER_PASSWORD_INVALID"
  | "ARMA_REFORGER_ADMIN_PASSWORD_INVALID"
  | "ARMA_REFORGER_ADMIN_INVALID"
  | "ARMA_REFORGER_TOO_MANY_ADMINS"
  | "ARMA_REFORGER_NAME_INVALID"
  | "ARMA_REFORGER_ADDRESS_INVALID"
  | "ARMA_REFORGER_VIEW_DISTANCE_INVALID"
  | "ARMA_REFORGER_RANGE_INVALID"
  | "ARMA_REFORGER_TYPE_INVALID"
  | "ARMA_REFORGER_BIND_ADDRESS_INVALID"
  | "ARMA_REFORGER_PLATFORMS_INVALID"
  | "ARMA_REFORGER_PLATFORMS_UNKNOWN"
  | "ARMA_REFORGER_RCON_INCOMPLETE"
  | "ARMA_REFORGER_CONFIG_CHANGED"
  | "ARMA_REFORGER_MOD_ID_INVALID"
  | "ARMA_REFORGER_MOD_NOT_FOUND"
  | "ARMA_REFORGER_MOD_DUPLICATE"
  | "ARMA_REFORGER_MOD_VERSION_INVALID"
  | "ARMA_REFORGER_WORKSHOP_UNREADABLE"
  | "ARMA_REFORGER_MODS_SERVER_RUNNING"
  | "ARMA_REFORGER_MODS_DEPENDENCIES_UNKNOWN"
  | "ARMA_REFORGER_MODS_CLEAN_FAILED"
  | "ARMA_REFORGER_MOD_SETTINGS_INVALID"
  | "ARMA_REFORGER_MOD_FILE_NOT_FOUND"
  | "ARMA_REFORGER_MOD_FILE_CHANGED"
  | "ARMA_REFORGER_MOD_FILE_INVALID"
  | "ARMA_REFORGER_MOD_FILE_LOCKED"
  | "ARMA_REFORGER_MOD_FILE_FAILED"
  | "ARMA_REFORGER_RCON_INVALID"
  | "ARMA_REFORGER_RCON_SERVER_RUNNING"
  // Changer de PC
  | "TRANSFER_FILE_INVALID"
  | "TRANSFER_FILE_TOO_NEW"
  | "TRANSFER_TARGET_RUNNING"
  | "TRANSFER_WRITE_FAILED"
  | "STOP_BEFORE_EXPORT";

// --- RuneScape: Dragonwilds ---
// Ports passés en arguments (-Port / -BeaconPort), le reste vit dans
// DedicatedServer.ini (voir DragonwildsSettings).
export interface DragonwildsLaunchConfig {
  port: number;
  beaconPort: number;
  /**
   * Le serveur retire AdminPassword de DedicatedServer.ini après l'avoir lu :
   * Nexum le garde ici et le réécrit dans le fichier avant chaque démarrage.
   */
  adminPassword: string;
  launchArguments: LaunchArguments;
}

// Vue fusionnée de la page Config : clés de DedicatedServer.ini (chaînes
// brutes) + Port / BeaconPort / AdminPassword / launchArguments (JSON) de la config de
// lancement.
export type DragonwildsSettings = Record<string, string | number>;

/** Sauvegarde de monde (.sav) — solo (client du jeu) ou du serveur. */
export interface DragonwildsWorld {
  /**
   * Nom inscrit dans la sauvegarde : c'est lui que le serveur cherche
   * (DefaultWorldName), pas le nom du fichier.
   */
  worldName: string;
  fileName: string;
  path: string;
  sizeBytes: number;
  lastModified: number;
}

// --- ARK: Survival Ascended ---
// Ligne de commande : carte, ports, joueurs max (seul -WinLiveMaxPlayers est
// pris en compte), BattlEye. Le reste de la page Config vit dans
// GameUserSettings.ini (mots de passe compris : ShooterGame.log écrit la
// ligne de commande en entier).
export interface ArkLaunchConfig {
  map: string;
  port: number;
  queryPort: number;
  rconPort: number;
  maxPlayers: number;
  battlEye: boolean;
  /**
   * Lancer par `AsaApiLoader.exe` (ServerAPI) quand il est installé : les
   * plugins de `ArkApi/Plugins` sont chargés. Sans effet sinon.
   */
  useServerApi: boolean;
  /** Lignes perso seulement (ARK n'a pas d'arguments connus, voir launchOptions). */
  launchArguments: LaunchArguments;
  /**
   * `?AltSaveDirectoryName=` : le monde est dans `Saved/<dossier>/<Carte>`
   * au lieu de `Saved/SavedArks/<Carte>` ("" = SavedArks, vérifié).
   */
  saveDirectory: string;
  /** Mods CurseForge, dans l'ordre de chargement (-mods=). */
  mods: ArkMod[];
  /**
   * Options de lancement du catalogue (src/shared/arkSettings/cli.ts), par
   * nom : "True" pour une option sans valeur.
   */
  launchOptions: Record<string, string>;
}

// Vue fusionnée de la page Config : clés de GameUserSettings.ini (chaînes
// brutes) + champs de ArkLaunchConfig (sans les mods, page Mods).
export type ArkSettings = Record<string, string | number | boolean>;

/** Réglage présent dans un fichier mais absent du catalogue (« Autres réglages »). */
export interface ArkUnknownSetting {
  /** Même forme que arkSettingId : `fichier:section:clé`. */
  id: string;
  file: "gus" | "game";
  /** Section du fichier : celle du jeu, ou celle d'un mod (un groupe par section). */
  section: string;
  key: string;
  value: string;
}

/** Ligne de lancement trouvée (log du serveur ou fichier .bat / .cmd). */
export interface ArkLaunchLineSource {
  line: string;
  file: string;
  modifiedAt: number;
}

/** Ce que l'import d'une ligne de lancement ne reprend pas tel quel. */
export type ArkImportNoticeCode =
  | "noMap"
  | "mapInvalid"
  | "maxPlayersQuery"
  | "queryFlag"
  | "multihome"
  | "valueWithSpace"
  | "invalidValue"
  | "batchVariable"
  | "portsSame"
  | "worldNotFound";

export interface ArkImportNotice {
  code: ArkImportNoticeCode;
  /** Option concernée, telle qu'écrite sur la ligne. */
  detail: string;
}

/** Dossier qui contient déjà le monde de la carte (`<Carte>.ark`). */
export interface ArkWorldLocation {
  /** "" = Saved/SavedArks, sinon le dossier d'AltSaveDirectoryName. */
  saveDirectory: string;
  modifiedAt: number;
  profiles: number;
  tribes: number;
}

export interface ArkImportPortConflict {
  serverName: string;
  port: number;
  protocol: "UDP" | "TCP";
  label: string;
}

/** Réglages des mods gardés en place par l'import (pour le résumé). */
export interface ArkModSettings {
  /** Sections des INI écrites par des mods (ou une carte). */
  iniSections: string[];
  /** Fichiers de `Saved/SaveGames` (dossier suivi d'un « / »). */
  files: string[];
  /** Plugins ServerAPI (AsaApiLoader.exe présent). */
  serverApiPlugins: string[];
}

/** Plugin ServerAPI d'un serveur ARK (`ArkApi/Plugins/<dossier>`). */
export interface ArkServerApiPlugin {
  folder: string;
  /** `FullName` de `PluginInfo.json`, sinon le nom du dossier. */
  name: string;
  version: string | null;
  /**
   * D'après le dernier log de ServerAPI. pending : chargement pas terminé
   * dans ce log (en cours, ou serveur arrêté pendant) ; unknown : absent
   * d'un log terminé, ou aucun log.
   */
  state: "loaded" | "failed" | "pending" | "unknown";
  /** Code d'erreur Windows d'un échec (`Error code: 1114`). */
  errorCode: number | null;
}

/** ServerAPI installé sur un serveur ARK (`ark:serverApi`). */
export interface ArkServerApiInfo {
  /** Version lue dans le dernier log (`ARK:SA Api V2.02`). */
  apiVersion: string | null;
  /** Date du dernier log, null si ServerAPI n'a jamais été lancé. */
  lastRunAt: number | null;
  plugins: ArkServerApiPlugin[];
}

/** Aperçu de l'import d'une ligne de lancement ARK. */
export interface ArkLaunchImport {
  /** Config Nexum obtenue (monde le plus récent présélectionné). */
  launch: ArkLaunchConfig;
  /** Clés `?Clé=valeur` écrites dans GameUserSettings.ini (sans les valeurs). */
  iniKeys: string[];
  /** `?AltSaveDirectoryName` de la ligne ("" sans). */
  lineSaveDirectory: string;
  worlds: ArkWorldLocation[];
  notices: ArkImportNotice[];
  conflicts: ArkImportPortConflict[];
  modSettings: ArkModSettings;
}

// --- Copier les mods et réglages d'un serveur ARK vers d'autres ---
export type ArkCopyPart = (typeof ARK_COPY_PARTS)[number];
export type ArkCopyModsMode = "add" | "replace";

export interface ArkCopyRequest {
  sourceId: string;
  targetIds: string[];
  parts: ArkCopyPart[];
  modsMode: ArkCopyModsMode;
}

export interface ArkCopyMod {
  id: number;
  /** Vide si le mod n'a jamais été téléchargé. */
  name: string;
}

/** Ce que la copie changerait chez une cible (des noms, jamais de valeur). */
export interface ArkCopyPreview {
  serverId: string;
  /** Erreur codée : serveur lancé, ou un autre de son dossier ; source jamais lancée. */
  blocked: string | null;
  /** Même installation que la source : mêmes fichiers INI, rien à y copier. */
  sharedConfig: boolean;
  /** Autres serveurs du dossier de la cible, dont les réglages changent aussi. */
  alsoChanged: string[];
  /** Carte de la cible (moddée : un mod retiré peut être le sien). */
  map: string;
  addedMods: ArkCopyMod[];
  removedMods: ArkCopyMod[];
  /** Mods ajoutés depuis une source pas cross-plateforme vers une cible qui l'est. */
  platformDiffers: boolean;
  /** Ordre ou état (passif, désactivé) différent pour les mods communs. */
  modsChanged: boolean;
  settings: string[];
  /** Retirés de la cible : ils reviennent au défaut du jeu. */
  resetSettings: string[];
  /** Sections de mods des INI. */
  modSettings: string[];
  options: string[];
}

export interface ArkCopyResult {
  serverId: string;
  error?: string;
}

/** Onglet « Réglages de jeu » : valeurs écrites, le reste vaut le défaut du jeu. */
export interface ArkSettingsState {
  /** Valeur brute par id de réglage du catalogue, seulement s'il est écrit. */
  values: Record<string, string>;
  unknown: ArkUnknownSetting[];
}

// --- Listes de Game.ini (onglet Listes de la page Config ARK) ---

export type ArkStatsTable =
  "Player" | "DinoWild" | "DinoTamed" | "DinoTamed_Add" | "DinoTamed_Affinity";

/** PerLevelStatsMultiplier_<table>[0..11] ; "" = valeur par défaut du jeu. */
export type ArkPerLevelStats = Record<ArkStatsTable, string[]>;

/** ConfigOverrideItemMaxQuantity. */
export interface ArkStackSize {
  /** Champs que Nexum n'édite pas, réécrits tels quels (structure UE). */
  extra?: string;
  itemClass: string;
  quantity: string;
  ignoreMultiplier: boolean;
}

/** OverrideNamedEngramEntries ; "" ou null = champ absent (le jeu garde le sien). */
export interface ArkEngramOverride {
  /** Champs que Nexum n'édite pas, réécrits tels quels (structure UE). */
  extra?: string;
  engramClass: string;
  hidden: boolean | null;
  pointsCost: string;
  levelRequirement: string;
  removePrereq: boolean | null;
}

export interface ArkEngramAutoUnlock {
  /** Champs que Nexum n'édite pas, réécrits tels quels (structure UE). */
  extra?: string;
  engramClass: string;
  level: string;
}

export interface ArkEngramLists {
  overrides: ArkEngramOverride[];
  autoUnlocks: ArkEngramAutoUnlock[];
  /** OverridePlayerLevelEngramPoints, un par niveau à partir du niveau 1. */
  levelPoints: string[];
  onlyAllowSpecified: boolean;
}

export type ArkSpawnMode = "add" | "subtract" | "override";

export interface ArkSpawnEntry {
  /** Champs que Nexum n'édite pas, réécrits tels quels (structure UE). */
  extra?: string;
  name: string;
  weight: string;
  /** Classes de créatures (NPCsToSpawnStrings). */
  creatures: string[];
}

export interface ArkSpawnLimit {
  /** Champs que Nexum n'édite pas, réécrits tels quels (structure UE). */
  extra?: string;
  creature: string;
  maxPercentage: string;
}

/** ConfigAdd/Subtract/OverrideNPCSpawnEntriesContainer. */
export interface ArkSpawnContainer {
  /** Champs que Nexum n'édite pas, réécrits tels quels (structure UE). */
  extra?: string;
  mode: ArkSpawnMode;
  container: string;
  entries: ArkSpawnEntry[];
  limits: ArkSpawnLimit[];
}

/** DinoSpawnWeightMultipliers ; "" ou null = champ absent. */
export interface ArkSpawnWeight {
  /** Champs que Nexum n'édite pas, réécrits tels quels (structure UE). */
  extra?: string;
  tag: string;
  weight: string;
  overrideLimit: boolean | null;
  limit: string;
}

/** NPCReplacements. */
export interface ArkNpcReplacement {
  /** Champs que Nexum n'édite pas, réécrits tels quels (structure UE). */
  extra?: string;
  from: string;
  to: string;
}

export interface ArkSpawnLists {
  containers: ArkSpawnContainer[];
  weights: ArkSpawnWeight[];
  replacements: ArkNpcReplacement[];
}

/** Une ressource d'un coût de fabrication (BaseCraftingResourceRequirements). */
export interface ArkCraftingResource {
  /** Champs que Nexum n'édite pas, réécrits tels quels (structure UE). */
  extra?: string;
  /** ResourceItemTypeString. */
  resource: string;
  /** BaseResourceRequirement. */
  quantity: string;
  /** bCraftingRequireExactResourceType : seule cette ressource compte, pas ses équivalents. */
  exact: boolean;
}

/** ConfigOverrideItemCraftingCosts : remplace toutes les ressources d'un objet. */
export interface ArkCraftingCost {
  /** Champs que Nexum n'édite pas, réécrits tels quels (structure UE). */
  extra?: string;
  /** ItemClassString. */
  item: string;
  resources: ArkCraftingResource[];
}

export interface ArkGameLists {
  stats: ArkPerLevelStats;
  stackSizes: ArkStackSize[];
  engrams: ArkEngramLists;
  spawns: ArkSpawnLists;
  craftingCosts: ArkCraftingCost[];
  /** Lignes illisibles, gardées telles quelles à l'enregistrement. */
  unreadable: string[];
}

export type ArkListName =
  "stats" | "stackSizes" | "engrams" | "spawns" | "craftingCosts";

/** Modification d'un réglage ; value null = retirer (valeur par défaut du jeu). */
export interface ArkSettingChange {
  id: string;
  value: string | null;
}

/** Mod de la liste : ID de projet CurseForge. Désactivé = absent de -mods=. */
export interface ArkMod {
  id: number;
  enabled: boolean;
  /**
   * Passif (`-passivemods`) : ses données sont chargées, ses fonctions non
   * (cluster). Absent = actif (`-mods`). Sans effet si `enabled` est faux.
   */
  passive?: boolean;
}

/** État d'un mod de la liste, tel que la page Mods l'affiche. */
export type ArkModState = "active" | "passive" | "disabled";

/**
 * Ce que Nexum sait d'un mod : library.json du serveur (mod déjà téléchargé)
 * ou API CurseForge (mod pas encore téléchargé, build avec clé).
 */
export interface ArkModInfo {
  id: number;
  name: string;
  summary: string;
  logoUrl: string | null;
  authors: string[];
  websiteUrl: string | null;
  premium: boolean;
  /** Fichier téléchargé par le serveur (library.json seulement). */
  installedFile: string | null;
  /** Date de publication de ce fichier (ISO). */
  installedFileDate: string | null;
}

export interface ArkModEntry extends ArkMod {
  info: ArkModInfo | null;
}

export interface ArkDownloadedMod extends ArkModInfo {
  /** Taille de son dossier dans `Mods/83374` (octets). */
  size: number;
}

/** Ce que « Nettoyer le dossier des mods » supprimerait. */
export interface ArkModsCleanup {
  /** Mods téléchargés hors liste (ni dans la liste ni dans `-mods=` perso). */
  mods: { id: number; name: string; size: number }[];
  /** Restes du dossier de travail `.temp` du serveur (octets). */
  tempSize: number;
  total: number;
}

export type ArkModSort = "popular" | "updated" | "downloads" | "name";

export interface ArkModSearchParams {
  query: string;
  sort: ArkModSort;
  /** Catégorie CurseForge, null = toutes. */
  categoryId: number | null;
  /** Nombre de résultats déjà affichés (« Charger plus »). */
  index: number;
}

export interface ArkModSearchResult extends ArkModInfo {
  downloadCount: number;
  /** Dernière mise à jour du mod (ISO), null si inconnue. */
  updatedAt: string | null;
  /** « Custom Cosmetics » : ne s'installe pas sur un serveur. */
  cosmetic: boolean;
  /** Pas cross-plateforme : refusé par un serveur ouvert aux consoles. */
  pcOnly: boolean;
}

export interface ArkModSearchPage {
  mods: ArkModSearchResult[];
  /** Plafonné à 10 000 (limite de l'API). */
  total: number;
}

export interface ArkModCategory {
  id: number;
  /** Nom anglais de l'API (repli si la catégorie n'a pas de traduction). */
  name: string;
}

export interface ArkModsState {
  mods: ArkModEntry[];
  /**
   * Téléchargés par le serveur (library.json, dossier encore sur le disque)
   * mais absents de la liste.
   */
  downloadedNotListed: ArkDownloadedMod[];
  /** ID encore écrits dans les arguments perso (-mods=…). */
  argsMods: number[];
  /** Build avec clé CurseForge : un ID ajouté est vérifié, Parcourir existe. */
  lookupAvailable: boolean;
}

// --- Enshrouded ---
// Toute la config vit dans enshrouded_server.json (à côté de l'exe) : la
// config de lancement ne garde que les arguments.
export interface EnshroudedLaunchConfig {
  launchArguments: LaunchArguments;
}

export type EnshroudedGameSettingValue = string | number | boolean;

/**
 * Clés d'enshrouded_server.json éditées par la page Config. Les durées de
 * `gameSettings` (dayTimeDuration, nightTimeDuration, fromHungerToStarving)
 * sont en MINUTES ici, en nanosecondes dans le fichier.
 */
export interface EnshroudedSettings {
  name: string;
  ip: string;
  queryPort: number;
  slotCount: number;
  voiceChatMode: string;
  enableVoiceChat: boolean;
  enableTextChat: boolean;
  /** Default | Relaxed | Hard | Survival | Custom (gameSettings lu si Custom). */
  gameSettingsPreset: string;
  gameSettings: Record<string, EnshroudedGameSettingValue>;
  saveDirectory: string;
  logDirectory: string;
  /** Config de lancement de Nexum, pas du fichier. */
  launchArguments: LaunchArguments;
}

/** Groupe d'utilisateurs : le mot de passe saisi en jeu donne ces droits. */
export interface EnshroudedUserGroup {
  name: string;
  password: string;
  canKickBan: boolean;
  canAccessInventories: boolean;
  canEditWorld: boolean;
  canEditBase: boolean;
  canExtendBase: boolean;
  reservedSlots: number;
}

// --- Arma Reforger ---
// Toute la config vit dans <serveur>\config.json, écrit par Nexum (le
// serveur ne le crée pas) : la config de lancement ne garde que les
// arguments ; `-config` et `-profile` sont toujours ajoutés par Nexum.
export interface ArmaReforgerLaunchConfig {
  launchArguments: LaunchArguments;
  /** Mods désactivés : retirés de config.json (le serveur ignore un champ
   * `enabled`, vérifié), gardés ici tels qu'ils y étaient (clés inconnues
   * comprises) pour être réactivés. */
  disabledMods: Record<string, unknown>[];
  /** Scénarios des mods (Workshop), par ID de mod : liste Scénario de la
   * page Config. */
  modScenarios: Record<string, ArmaReforgerModScenario[]>;
}

/**
 * Clés de config.json éditées par la page Config, à plat. Dans le fichier :
 * `bindPort` / `publicAddress` / `publicPort` en tête, `a2s.port`,
 * `game.*` et `game.gameProperties.*` ; emplacement des clés facultatives
 * dans `main/games/armareforger/optionalSettings.ts`.
 */
export interface ArmaReforgerSettings {
  name: string;
  password: string;
  passwordAdmin: string;
  /** IdentityId ou SteamID, 20 au plus. */
  admins: string[];
  scenarioId: string;
  maxPlayers: number;
  visible: boolean;
  crossPlatform: boolean;
  bindPort: number;
  publicAddress: string;
  publicPort: number;
  a2sPort: number;
  serverMaxViewDistance: number;
  networkViewDistance: number;
  disableThirdPerson: boolean;
  battlEye: boolean;
  VONCanTransmitCrossFaction: boolean;
  // Clés facultatives : écrites seulement si l'utilisateur les change.
  /** IPv4, vide = toutes les adresses du PC. */
  bindAddress: string;
  a2sAddress: string;
  /** Vide = clé absente (défaut du jeu). */
  supportedPlatforms: string[];
  modsRequiredByDefault: boolean;
  /** Mètres, 0 = clé absente (chaque joueur choisit). */
  serverMinGrassDistance: number;
  fastValidation: boolean;
  VONDisableUI: boolean;
  VONDisableDirectSpeechUI: boolean;
  /** Minutes, 0 = pas de sauvegarde automatique. */
  autoSaveInterval: number;
  hiveId: number;
  /** -1 = limite du scénario. */
  aiLimit: number;
  disableAI: boolean;
  /** Secondes. */
  playerSaveTime: number;
  /** Secondes. */
  slotReservationTimeout: number;
  joinQueueMaxSize: number;
  lobbyPlayerSynchronise: boolean;
  disableServerShutdown: boolean;
  disableCrashReporter: boolean;
  /** Vrai si la liste existe dans le fichier (vide = tous les navmesh). */
  disableNavmeshStreaming: boolean;
}

/**
 * Vue de la page Config partagée (`ConfigPage`, valeurs simples) : clés
 * d'`ArmaReforgerSettings`, `admins` un par ligne, plus `launchArguments`
 * (JSON) de la config de lancement.
 */
export type ArmaReforgerConfigView = Record<string, string | number | boolean>;

// --- Mods Arma Reforger ---
// Workshop de Bohemia : pas d'API documentée, Nexum lit le JSON des pages
// publiques (src/main/games/armareforger/CLAUDE.md).

/** Entrée de `game.mods` (config.json). Sans `version` : la dernière. */
export interface ArmaReforgerModEntry {
  /** GUID du Workshop, 16 caractères hexadécimaux en majuscules. */
  modId: string;
  name: string;
  version?: string;
}

export interface ArmaReforgerModScenario {
  /** Valeur de `scenarioId` ({GUID}Missions/….conf). */
  id: string;
  name: string;
}

/** Scénario d'un mod de la liste, proposé par la page Config. */
export interface ArmaReforgerModScenarioOption extends ArmaReforgerModScenario {
  modName: string;
}

export interface ArmaReforgerModDependency {
  id: string;
  name: string;
  version: string;
  /** Octets. */
  size: number;
}

/** Fiche d'un mod sur le Workshop. */
export interface ArmaReforgerWorkshopMod {
  id: string;
  name: string;
  summary: string;
  author: string;
  /** Version courante. */
  version: string;
  size: number;
  previewUrl: string | null;
  /** Versions publiées, de la plus récente à la plus ancienne. */
  versions: string[];
  /** Toutes les dépendances (liste à plat), téléchargées par le serveur. */
  dependencies: ArmaReforgerModDependency[];
  scenarios: ArmaReforgerModScenario[];
}

export interface ArmaReforgerListedMod {
  modId: string;
  name: string;
  /** Version épinglée, null = la dernière. */
  version: string | null;
  enabled: boolean;
  /** null : Workshop injoignable ou mod introuvable. */
  workshop: ArmaReforgerWorkshopMod | null;
  /** Le Workshop a répondu que ce mod n'existe pas (ou plus). */
  notOnWorkshop: boolean;
  /** Version présente dans profile\addons, null si pas encore téléchargé. */
  downloadedVersion: string | null;
}

/** Mod présent dans profile\addons (ServerData.json). */
export interface ArmaReforgerDownloadedMod {
  id: string;
  name: string;
  version: string;
  size: number;
}

/**
 * Réglages des mods d'un serveur Arma Reforger : contenu de
 * `game.gameProperties.missionHeader` (clés propres à chaque mod, à côté des
 * réglages de scénario du jeu).
 */
export type ArmaReforgerModSettings = Record<string, unknown>;

export interface ArmaReforgerModSettingsFile {
  settings: ArmaReforgerModSettings;
  /** config.json tel quel : une clé en double ne se voit que dans le texte. */
  fileText: string;
}

/** Fichier de réglages créé par un mod dans le profil du serveur. */
export interface ArmaReforgerModFile {
  /** Chemin dans le dossier, avec « / ». */
  path: string;
  size: number;
  mtime: number;
}

export interface ArmaReforgerModFiles {
  /** Dossier parcouru (`profile\profile`), vide sans dossier de serveur. */
  folder: string;
  files: ArmaReforgerModFile[];
}

export interface ArmaReforgerModsState {
  mods: ArmaReforgerListedMod[];
  /** Téléchargés mais ni dans la liste ni dépendance d'un mod de la liste. */
  downloadedNotListed: ArmaReforgerDownloadedMod[];
  /** Fiche d'au moins un mod illisible (réseau, page changée). */
  workshopIncomplete: boolean;
  /** Scénario choisi qu'aucun mod actif ne fournit : le serveur refuserait
   * de démarrer. null si tout va bien ou si on ne peut pas le savoir. */
  missingScenario: string | null;
}

export type ArmaReforgerModSort = "subscribers" | "popularity" | "newest";
export type ArmaReforgerModCategory =
  (typeof ARMA_REFORGER_MOD_CATEGORIES)[number];

export interface ArmaReforgerModSearchParams {
  search: string;
  sort: ArmaReforgerModSort;
  /** null : toutes les catégories. */
  category: ArmaReforgerModCategory | null;
}

/** Ligne de la recherche du Workshop (sans dépendances ni versions). */
export interface ArmaReforgerModSearchResult {
  id: string;
  name: string;
  summary: string;
  author: string;
  version: string;
  size: number;
  previewUrl: string | null;
  subscribers: number;
  /** Part d'avis positifs (0 à 1), sans valeur si `ratingCount` vaut 0. */
  rating: number;
  ratingCount: number;
}

export interface ArmaReforgerModSearchPage {
  mods: ArmaReforgerModSearchResult[];
  total: number;
  isLastPage: boolean;
}

export interface ArmaReforgerModsCleanup {
  mods: ArmaReforgerDownloadedMod[];
  total: number;
}

// --- Mods Valheim ---
// Registres de mods supportés — Hexium expose une API "compatible Thunderstore"
// (mêmes endpoints /c/{communauté}/api/v1/package/, même champ owner au lieu de
// namespace) donc les deux sont traités par le même client, voir ModRegistryClient.
export type ModRegistry = "thunderstore" | "hexium";

/**
 * Progression d'une installation de BepInEx ou d'un mod (`valheim:mods:progress`),
 * traduite par le renderer. `batch` : position dans une série (import de
 * profil, mods d'un serveur importé).
 */
export type ModInstallProgress = (
  | { step: "resolving"; name: string }
  | { step: "downloading"; name: string; version: string; percent?: number }
  | { step: "extracting"; name: string }
) & { batch?: InstallBatch };

/** Position d'un mod dans une série (« Mod 3/12 »). */
export interface InstallBatch {
  index: number;
  total: number;
}

export interface ValheimMod {
  modId: number;
  fileId: number;
  name: string;
  version: string;
  author: string;
  summary: string;
  installedAt: number;
  enabled: boolean;
  installDir: string; // nom du dossier dans BepInEx/plugins/
  pictureUrl?: string;
  /** Date de publication de cette version sur le registre d'origine (unix seconds). */
  publishedAt?: number;
  source?: ModRegistry | "manual";
  // "Auteur-Nom-Version" — nom historique conservé (persisté dans mods.json),
  // vaut pour Thunderstore ET Hexium ; `source` dit lequel interpréter.
  thunderstoreCode?: string;
}

export interface ValheimModConfigFile {
  name: string;
  size: number;
  mtime: number;
}

export interface ThunderstoreModInfo {
  mod_id: number;
  name: string;
  summary: string;
  picture_url?: string;
  version: string;
  author: string;
  endorsement_count: number;
  updated_timestamp: number;
  registry: ModRegistry;
  /** Package marqué déprécié par son auteur sur ce registre. */
  deprecated?: boolean;
}

/** Une page de l'onglet Parcourir (tendances, récents ou recherche). */
export interface ModBrowsePage {
  mods: ThunderstoreModInfo[];
  /** Nombre total de mods de la liste ou de résultats de la recherche. */
  total: number;
}

export interface ThunderstoreModVersion {
  file_id: number;
  file_name: string;
  version: string;
  size_kb: number;
  category_name: string;
  description: string;
  uploaded_timestamp: number;
}

export interface ModUpdate {
  installedCode: string;
  latestCode: string;
  latestVersion: string;
  name: string;
  author: string;
  /** Registre à utiliser pour installer cette mise à jour. */
  registry: ModRegistry;
  /** true si `registry` diffère du registre sur lequel le mod est actuellement installé (ex: mod déprécié sur Thunderstore, toujours maintenu sur Hexium). */
  sourceChanged: boolean;
}

/** Résultat du partage du modpack d'un serveur Valheim (code r2modman/Gale). */
export interface ModpackShare {
  /** Code à coller dans Gale / r2modman (Importer un profil → code). */
  code: string;
  /** Mods inclus (BepInExPack compris). */
  modCount: number;
  /** Mods installés à la main, sans code de registre : non inclus. */
  skippedManual: number;
  /** Mods en version préliminaire (`1.2.0-beta.1`), que le r2x ne sait pas écrire : non inclus. */
  skippedPrerelease: number;
  /** Le pack contient des mods Hexium : r2modman ne sait pas les installer. */
  includesHexium: boolean;
}

export interface ModUpdateCheck {
  updates: ModUpdate[];
  /** `thunderstoreCode` des mods installés dont le package est déprécié sur leur registre d'origine. */
  deprecatedCodes: string[];
}

// --- Historique des joueurs ---
export interface PlayerSession {
  joinAt: number;
  leaveAt: number | null;
}

export interface PlayerHistoryEntry {
  userId: string;
  playerId: string;
  name: string;
  firstSeen: number;
  lastSeen: number;
  lastIp: string;
  totalPlaytimeMs: number;
  sessionCount: number;
  online: boolean;
  currentSessionStart: number | null;
  sessions: PlayerSession[];
}

/** Sélecteur de dossier (`dialog:selectFolder`). */
export interface SelectFolderOptions {
  /** Dossier du champ, sur lequel ouvrir le sélecteur (ou son parent existant). */
  defaultPath?: string;
  /** Dossier depuis lequel résoudre un `defaultPath` relatif (dossier du serveur). */
  basePath?: string;
  /** Renvoyer un chemin relatif (`./x`) quand le dossier choisi est dans `basePath`. */
  relativeToBase?: boolean;
}

// --- Changer de PC : export / import (issue #172, src/main/transfer/) ---
export interface TransferAppSettings {
  language?: "fr" | "en";
  closeToTray?: boolean;
  betaUpdates?: boolean;
  launchAtLogin?: boolean;
}

/** Dossiers d'un serveur, à confirmer sur le nouveau PC ("" = défaut). */
export interface TransferServerPaths {
  path: string;
  backupDir: string;
  /** Valheim seulement. */
  savedir: string;
  /** Valheim seulement. */
  logFile: string;
}

export interface SettingsImportServer {
  /** Position dans le fichier : identifie le serveur dans `SettingsImportChoice`. */
  index: number;
  name: string;
  gameType: GameType;
  paths: TransferServerPaths;
}

export interface SettingsImportPreview {
  filePath: string;
  exportedAt: number;
  includesPasswords: boolean;
  app: TransferAppSettings;
  customFirewallRules: FirewallNamedRule[];
  servers: SettingsImportServer[];
}

export interface SettingsImportChoice {
  filePath: string;
  /** Serveurs cochés seulement, avec leurs dossiers confirmés. */
  servers: { index: number; paths: TransferServerPaths }[];
  applyAppSettings: boolean;
  importFirewallRules: boolean;
  /** Crée aussi les règles dans le pare-feu de Windows (une invite UAC). */
  applyFirewallRules: boolean;
}

export interface SettingsImportResult {
  serverIds: string[];
  /** Réglages appliqués (le renderer change sa langue), null si non cochés. */
  app: TransferAppSettings | null;
  /** Code FW_ERROR si l'application dans le pare-feu a échoué. */
  firewallError?: string;
}

export interface ServerArchivePreview {
  /** Dossier d'extraction temporaire, à passer à l'import ou à l'annulation. */
  token: string;
  name: string;
  gameType: GameType;
  exportedAt: number;
  includesPasswords: boolean;
  hasWorld: boolean;
  configFiles: number;
  mods: number;
  /** Dossiers sur le PC d'origine. */
  paths: TransferServerPaths;
}

/** Ce que l'import d'un serveur toucherait dans les dossiers choisis. */
export interface ServerImportConflicts {
  /** Fichiers du monde importé déjà présents (non copiés sans `replaceWorld`). */
  world: boolean;
  /** Fichiers de config déjà présents, remplacés (copie `.backup`). */
  configFiles: string[];
  /** Serveur lancé qui utilise ces dossiers : import refusé. */
  runningServer: string | null;
}

export interface ServerArchiveImportChoice {
  token: string;
  name: string;
  paths: TransferServerPaths;
  /** Écrase les fichiers du monde déjà présents dans le dossier cible. */
  replaceWorld: boolean;
}

export interface ServerArchiveImportResult {
  serverId: string;
  world: "copied" | "skipped" | "none";
  pendingMods: number;
}

/** Mod Valheim à réinstaller après l'import d'un serveur. */
export interface PendingMod {
  code: string;
  registry: ModRegistry;
  enabled: boolean;
}
