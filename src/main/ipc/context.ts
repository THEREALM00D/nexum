import type { SessionLogStore } from "../logs/SessionLogStore";
import type { BrowserWindow, App } from "electron";
import type { ServerManager, StopConfig } from "../server/ServerManager";
import type { SteamCMD } from "../steamcmd/SteamCMD";
import type { PalConfigParser } from "../games/palworld/PalConfigParser";
import type { AstroConfigParser } from "../games/astroneer/AstroConfigParser";
import type { SystemMonitor } from "../monitor/SystemMonitor";
import type { FirewallManager } from "../firewall/FirewallManager";
import type { BackupManager } from "../backup/BackupManager";
import type { RestartScheduler } from "../scheduler/RestartScheduler";
import type { ServerManagerRegistry } from "../servers/ServerManagerRegistry";
import type { PlayerHistoryRegistry } from "../servers/PlayerHistoryRegistry";
import type { ServerRegistry } from "../servers/ServerRegistry";
import type Store from "electron-store";
import type {
  RestartConfig,
  LaunchArgsConfig,
  Server,
  ServerConfig,
  ValheimLaunchConfig,
  AstroneerLaunchConfig,
  DragonwildsLaunchConfig,
  EnshroudedLaunchConfig,
  ArkLaunchConfig,
  ArmaReforgerLaunchConfig,
} from "../../shared/types";
import type { StoredRestartConfig } from "../servers/restartDefaults";

export interface AppStore {
  // Legacy globaux (Phase 1) : utilisés pour la migration vers serversConfig.
  // Plus lus directement après migration — passer par ctx.getServerConfig().
  serverPath?: string;
  launchArgs?: LaunchArgsConfig;
  autoRestart?: boolean;
  backupDir?: string;
  backupKeep?: number;
  backupIntervalMinutes?: number;
  restartSchedule?: StoredRestartConfig;

  // Multi-serveur : liste + serveur actif + config par-serveur (Phase 2a)
  servers: Server[];
  activeServerId: string | null;
  serversConfig: Record<string, ServerConfig>;

  // Fermer la fenêtre garde Nexum dans la zone de notification (défaut : oui)
  closeToTray?: boolean;
  // Notification « Nexum tourne toujours » déjà montrée une fois
  trayHintShown?: boolean;
  // Langue de l'UI, pour les textes du main (menu de l'icône)
  language?: "fr" | "en";
  // Mises à jour : proposer aussi les versions bêta (défaut : non)
  betaUpdates?: boolean;
}

export interface IpcContext {
  app: App;
  store: Store<AppStore>;
  servers: ServerRegistry;
  serverManagers: ServerManagerRegistry;
  /** Logs persistants par session (un fichier par démarrage de serveur). */
  sessionLogs: SessionLogStore;
  /**
   * Helper compat : retourne le ServerManager du serveur actif, ou lance si
   * aucun serveur n'est sélectionné. Évite de mettre `null` partout dans les
   * handlers qui supposaient déjà un serveur unique.
   */
  requireActiveManager: () => ServerManager;
  steamcmd: SteamCMD;
  configParser: PalConfigParser;
  astroConfigParser: AstroConfigParser;
  systemMonitor: SystemMonitor;
  firewall: FirewallManager;
  backup: BackupManager;
  restartScheduler: RestartScheduler;
  playerHistories: PlayerHistoryRegistry;
  broadcastLog: (serverId: string, line: string) => void;
  /** Joueurs connectés d'un serveur lancé, null s'il n'a pas de source de joueurs. */
  getOnlinePlayers: (serverId: string) => number | null;
  /** Dossier de sauvegarde d'un serveur (par défaut : serveur actif). */
  getBackupDir: (serverId?: string) => string;
  getRestartConfig: () => RestartConfig;
  /**
   * Lit la config d'arrêt (REST API + creds) pour un serveur donné.
   * `serverId` est optionnel : par défaut, le serveur actif.
   */
  getStopConfig: (serverId?: string) => StopConfig;
  /** Path d'un serveur par son id (par défaut : serveur actif). */
  getServerPath: (serverId?: string) => string;
  // Multi-serveur : helpers pour récupérer le serveur actif. Tous les handlers
  // qui parlent "du serveur" doivent passer par ces helpers, jamais lire
  // serverPath directement du store.
  getActiveServer: () => Server | null;
  getActiveServerPath: () => string;
  // Met à jour le path du serveur actif (legacy compat : steamcmd/misc setServerPath).
  // Si aucun serveur n'existe encore, en crée un avec ce path.
  setActiveServerPath: (path: string) => void;

  // Accès à la config par-serveur (Phase 2a).
  // `serverId` est optionnel : par défaut, le serveur actif.
  getServerConfig: (serverId?: string) => ServerConfig;
  updateServerConfig: (
    serverId: string | undefined,
    patch: Partial<ServerConfig>,
  ) => ServerConfig;
  /** Supprime la config stockée d'un serveur (sans toucher au filesystem). */
  removeServerConfig: (serverId: string) => void;

  // Config Valheim par-serveur (launch args spécifiques à Valheim)
  getValheimConfig: (serverId?: string) => ValheimLaunchConfig;
  updateValheimConfig: (
    serverId: string | undefined,
    patch: Partial<ValheimLaunchConfig>,
  ) => void;

  // Config Astroneer par-serveur (launch args spécifiques à Astroneer)
  getAstroneerConfig: (serverId?: string) => AstroneerLaunchConfig;
  updateAstroneerConfig: (
    serverId: string | undefined,
    patch: Partial<AstroneerLaunchConfig>,
  ) => void;

  // Config Dragonwilds par-serveur (ports, mot de passe admin, args)
  getDragonwildsConfig: (serverId?: string) => DragonwildsLaunchConfig;
  updateDragonwildsConfig: (
    serverId: string | undefined,
    patch: Partial<DragonwildsLaunchConfig>,
  ) => void;

  // Config ARK par-serveur (ligne de commande ; le reste est dans l'INI)
  getArkConfig: (serverId?: string) => ArkLaunchConfig;
  updateArkConfig: (
    serverId: string | undefined,
    patch: Partial<ArkLaunchConfig>,
  ) => ServerConfig;
  // Config Enshrouded par-serveur (arguments libres, le reste est dans le JSON)
  getEnshroudedConfig: (serverId?: string) => EnshroudedLaunchConfig;
  updateEnshroudedConfig: (
    serverId: string | undefined,
    patch: Partial<EnshroudedLaunchConfig>,
  ) => void;

  // Config Arma Reforger par-serveur (arguments, le reste est dans config.json)
  getArmaReforgerConfig: (serverId?: string) => ArmaReforgerLaunchConfig;
  updateArmaReforgerConfig: (
    serverId: string | undefined,
    patch: Partial<ArmaReforgerLaunchConfig>,
  ) => void;

  /** Dossier userData/servers/{id}/ utilisé pour stocker mods.json et les ZIPs temp. */
  getModsDataDir: (serverId?: string) => string;
}

export type BrowserWindowModule = typeof BrowserWindow;
