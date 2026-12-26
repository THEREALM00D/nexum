import { BrowserWindow, app } from "electron/main";
import { setLanguage } from "../i18n/language";
import { join } from "path";
import { SteamCMD } from "../steamcmd/SteamCMD";
import { PalConfigParser } from "../games/palworld/PalConfigParser";
import { AstroConfigParser } from "../games/astroneer/AstroConfigParser";
import { SystemMonitor } from "../monitor/SystemMonitor";
import { FirewallManager } from "../firewall/FirewallManager";
import { BackupManager } from "../backup/BackupManager";
import {
  clearSavedDefaultBackupDirs,
  defaultBackupDirForServer,
} from "../backup/defaultBackupDir";
import { RestartScheduler } from "../scheduler/RestartScheduler";
import {
  createIntervalSchedulers,
  startSchedulers,
} from "../scheduler/startSchedulers";
import { PalworldApiClient } from "../games/palworld/PalworldApiClient";
import { OdinEyeApiClient } from "../games/valheim/OdinEyeApiClient";
import { ServerRegistry } from "../servers/ServerRegistry";
import {
  DEFAULT_SERVER_CONFIG,
  ServerConfigStore,
} from "../servers/ServerConfigStore";
import { ServerManagerRegistry } from "../servers/ServerManagerRegistry";
import { SessionLogStore } from "../logs/SessionLogStore";
import { PlayerHistoryRegistry } from "../servers/PlayerHistoryRegistry";
import type {
  RestartConfig,
  ValheimLaunchConfig,
  AstroneerLaunchConfig,
  DragonwildsLaunchConfig,
  EnshroudedLaunchConfig,
  ArmaReforgerLaunchConfig,
  ArkLaunchConfig,
} from "../../shared/types";
import type { AppStore, IpcContext } from "./context";
import { registerMiscHandlers } from "./handlers/misc";
import { registerShellHandlers } from "./handlers/shell";
import { registerLogsHandlers } from "./handlers/logs";
import { registerSteamHandlers } from "./handlers/steam";
import { registerServerHandlers } from "./handlers/server";
import { registerFirewallHandlers } from "./handlers/firewall";
import { registerBackupHandlers } from "./handlers/backup";
import { registerScheduleHandlers } from "./handlers/schedule";
import { registerBulkHandlers } from "./handlers/bulk";
import { startStuckStartWatch } from "../server/stuckStartWatch";
import { startRamSampler } from "../monitor/ramSampler";
import { scheduleProcessTuning } from "../server/processTuning";
import { registerServersHandlers } from "./handlers/servers";
import { registerTransferHandlers } from "./handlers/transfer";
import { registerAutoUpdater } from "../update/AutoUpdater";
import { confirmAndStopServers } from "../server/quitGuard";
import { registerPalapiHandlers } from "../games/palworld/handlers/palapi";
import { registerPlayersHandlers } from "../games/palworld/handlers/players";
import { registerValheimHandlers } from "../games/valheim/handlers/config";
import { registerValheimModsHandlers } from "../games/valheim/handlers/mods";
import { registerAstroneerHandlers } from "../games/astroneer/handlers/config";
import { registerDragonwildsHandlers } from "../games/dragonwilds/handlers/config";
import { registerDragonwildsWorldHandlers } from "../games/dragonwilds/handlers/worlds";
import { registerEnshroudedHandlers } from "../games/enshrouded/handlers/config";
import { registerArmaReforgerHandlers } from "../games/armareforger/handlers/config";
import { registerArmaReforgerModsHandlers } from "../games/armareforger/handlers/mods";
import { registerArmaReforgerModChangesHandlers } from "../games/armareforger/handlers/modChanges";
import { registerArmaReforgerRawConfigHandlers } from "../games/armareforger/handlers/rawConfig";
import { registerArmaReforgerModFilesHandlers } from "../games/armareforger/handlers/modFiles";
import { registerArmaReforgerModSettingsHandlers } from "../games/armareforger/handlers/modSettings";
import { registerArmaReforgerModsCleanupHandlers } from "../games/armareforger/handlers/modsCleanup";
import { registerArmaReforgerRconHandlers } from "../games/armareforger/handlers/rcon";
import { ArmaReforgerRconClient } from "../games/armareforger/ArmaReforgerRconClient";
import { readRcon } from "../games/armareforger/rcon";
import type { PlayerApiClient } from "../players/PlayerHistoryTracker";
import { registerArkHandlers } from "../games/ark/handlers/config";
import { registerArkModsHandlers } from "../games/ark/handlers/mods";
import { registerArkModsCleanupHandlers } from "../games/ark/handlers/modsCleanup";
import { registerArkSettingsHandlers } from "../games/ark/handlers/settings";
import { registerArkLaunchImportHandlers } from "../games/ark/handlers/launchImport";
import { registerArkCopyHandlers } from "../games/ark/handlers/copy";
import { registerArkServerApiHandlers } from "../games/ark/handlers/serverApi";
import { arkRconClient } from "../games/ark/rcon";
import { registerConfigBackupHandlers } from "./handlers/configBackup";
import {
  backupProfileAfterLeave,
  registerArkProfileHandlers,
} from "../games/ark/handlers/profiles";
import { getGameStopConfig } from "../games/registry";
import { autoStartServers } from "../server/startServer";
import { registerCrashRestart } from "../server/crashRestart";
import { AppError } from "../utils/appError";
import { sendToRenderer } from "./rendererEvents";
import { isQaBuild } from "../startup/qaBuild";
import { usesInstalledAppData } from "../startup/devInstance";

export async function registerIpcHandlers(): Promise<IpcContext> {
  // electron-store est en ESM pur depuis la v9 (plus de build CommonJS) —
  // notre process main est en CJS, donc un import statique planterait
  // (ERR_REQUIRE_ESM / "Store is not a constructor").
  const { default: Store } = await import("electron-store");
  const store = new Store<AppStore>();
  // Langue des lignes [Manager] écrites avant que le renderer l'envoie
  // (démarrage automatique, adoption).
  setLanguage(store.get("language", "fr"));
  const servers = new ServerRegistry(store);
  const serverConfigs = new ServerConfigStore(store);

  // Phase 1 multi-serveur : migre l'ancien `serverPath` unique en premier
  // entry de la liste. No-op si déjà migré ou si pas de legacy à migrer.
  const migrated = servers.migrateLegacy();
  servers.migrateColors();
  // Phase 2a : migre les anciennes configs globales (launchArgs / backup* /
  // restartSchedule) vers la config du premier serveur. Idempotent.
  // Phase 4 : on passe aussi l'ancien default backup dir partagé pour
  // préserver l'accès aux .zip existants après migration.
  const firstServer = migrated ?? servers.list()[0];
  if (firstServer) {
    const legacyBackupDefault = join(app.getPath("userData"), "backups");
    serverConfigs.migrateLegacy(firstServer.id, legacyBackupDefault);
  }
  clearSavedDefaultBackupDirs(servers, serverConfigs, app.getPath("userData"));

  // Helpers utilisés partout : centralisent la résolution du serveur "actif".
  // Tant qu'on n'a pas la Phase 2 (handlers paramétrés par serverId), tout le
  // backend continue de fonctionner sur l'unique serveur actif.
  const getActiveServer = () => servers.getActive();
  const getActiveServerPath = (): string => getActiveServer()?.path ?? "";
  const setActiveServerPath = (path: string): void => {
    const active = servers.getActive();
    if (active) {
      servers.update(active.id, { path });
    } else {
      // Premier lancement / app fresh : on crée un serveur avec ce path.
      servers.create({ name: "", path, gameType: "palworld" });
    }
    // On garde aussi `serverPath` en sync pour la rétrocompat (handlers pas
    // encore migrés, ou versions précédentes installées en dual-boot).
    store.set("serverPath", path);
  };

  // Phase 2a : helpers pour la config par-serveur.
  const resolveServerId = (id: string | undefined): string => {
    const resolved = id ?? servers.getActiveId();
    if (!resolved) throw new AppError("NO_ACTIVE_SERVER");
    return resolved;
  };
  const getServerConfig = (id?: string) =>
    serverConfigs.get(resolveServerId(id));
  const updateServerConfig = (
    id: string | undefined,
    patch: Parameters<typeof serverConfigs.update>[1],
  ) => serverConfigs.update(resolveServerId(id), patch);
  const removeServerConfig = (id: string) => serverConfigs.remove(id);
  const getValheimConfig = (id?: string) =>
    serverConfigs.get(resolveServerId(id)).valheimConfig;
  const updateValheimConfig = (
    id: string | undefined,
    patch: Partial<ValheimLaunchConfig>,
  ) =>
    serverConfigs.update(resolveServerId(id), {
      valheimConfig: patch as ValheimLaunchConfig,
    });
  const getAstroneerConfig = (id?: string) =>
    serverConfigs.get(resolveServerId(id)).astroneerConfig;
  const updateAstroneerConfig = (
    id: string | undefined,
    patch: Partial<AstroneerLaunchConfig>,
  ) =>
    serverConfigs.update(resolveServerId(id), {
      astroneerConfig: patch as AstroneerLaunchConfig,
    });
  const getDragonwildsConfig = (id?: string) =>
    serverConfigs.get(resolveServerId(id)).dragonwildsConfig;
  const updateDragonwildsConfig = (
    id: string | undefined,
    patch: Partial<DragonwildsLaunchConfig>,
  ) =>
    serverConfigs.update(resolveServerId(id), {
      dragonwildsConfig: patch as DragonwildsLaunchConfig,
    });
  const getEnshroudedConfig = (id?: string) =>
    serverConfigs.get(resolveServerId(id)).enshroudedConfig;
  const updateEnshroudedConfig = (
    id: string | undefined,
    patch: Partial<EnshroudedLaunchConfig>,
  ) =>
    serverConfigs.update(resolveServerId(id), {
      enshroudedConfig: patch as EnshroudedLaunchConfig,
    });
  const getArmaReforgerConfig = (id?: string) =>
    serverConfigs.get(resolveServerId(id)).armaReforgerConfig;
  const updateArmaReforgerConfig = (
    id: string | undefined,
    patch: Partial<ArmaReforgerLaunchConfig>,
  ) =>
    serverConfigs.update(resolveServerId(id), {
      armaReforgerConfig: patch as ArmaReforgerLaunchConfig,
    });

  const getArkConfig = (id?: string) =>
    serverConfigs.get(resolveServerId(id)).arkConfig;
  const updateArkConfig = (
    id: string | undefined,
    patch: Partial<ArkLaunchConfig>,
  ) =>
    serverConfigs.update(resolveServerId(id), {
      arkConfig: patch as ArkLaunchConfig,
    });

  const getModsDataDir = (id?: string): string => {
    const serverId = resolveServerId(id);
    return join(app.getPath("userData"), "servers", serverId);
  };

  // Logs persistants, un fichier par session. Une nouvelle session vide la
  // vue Logs de l'app (« server:logSession »).
  const sessionLogs = new SessionLogStore(
    (serverId) => join(app.getPath("userData"), "servers", serverId),
    (serverId) => sendToRenderer("server:logSession", { serverId }),
  );
  app.on("will-quit", () => sessionLogs.flushAll());
  const serverManagers = new ServerManagerRegistry(servers, sessionLogs);
  const requireActiveManager = () => {
    const mgr = serverManagers.getActive();
    if (!mgr) throw new AppError("NO_ACTIVE_SERVER");
    return mgr;
  };
  const steamcmd = new SteamCMD();
  const configParser = new PalConfigParser();
  const astroConfigParser = new AstroConfigParser();
  const systemMonitor = new SystemMonitor();
  const firewall = new FirewallManager();
  const backup = new BackupManager();
  const restartScheduler = new RestartScheduler();
  const intervalSchedulers = createIntervalSchedulers();
  const playerHistories = new PlayerHistoryRegistry(
    app.getPath("userData"),
    servers,
  );
  // Phase 2c : migre l'ancien history.json partagé vers le premier serveur
  if (firstServer) playerHistories.migrateLegacy(firstServer.id);

  const broadcastLog = (serverId: string, line: string): void =>
    sendToRenderer("server:log", { serverId, line });

  const getBackupDir = (serverId?: string): string => {
    const id = serverId ?? servers.getActive()?.id;
    if (!id) return backup.getDefaultBackupDir(app.getPath("userData"));
    const stored = serverConfigs.get(id).backup.backupDir;
    return stored || defaultBackupDirForServer(app.getPath("userData"), id);
  };

  const getRestartConfig = (): RestartConfig => {
    const active = servers.getActive();
    if (!active) return DEFAULT_SERVER_CONFIG.restart;
    return serverConfigs.get(active.id).restart;
  };

  const getServerPath = (id?: string): string => {
    if (!id) return getActiveServerPath();
    return servers.list().find((s) => s.id === id)?.path ?? "";
  };

  const getStopConfig = (serverId?: string) => {
    const server = serverId
      ? servers.list().find((s) => s.id === serverId)
      : servers.getActive();
    const gameType = server?.gameType ?? "palworld";
    return getGameStopConfig(
      gameType,
      getServerPath(serverId),
      configParser,
      getServerConfig(server?.id),
    );
  };

  // Tracker d'historique : démarre par serveur quand son API de suivi joueurs
  // est dispo (REST Palworld, plugin Odin-Eye pour Valheim, RCON pour ARK et
  // Arma Reforger ; pas de source pour les autres), s'arrête sinon. Chaque
  // serveur est suivi indépendamment (via son propre manager/path) pour ne
  // pas mélanger les données quand plusieurs serveurs tournent en parallèle :
  // pointer sur "le serveur actif" ferait dériver le tracker d'un serveur vers
  // l'API d'un autre dès qu'on change l'actif.
  const getApiClientForServer =
    (serverId: string) => (): PlayerApiClient | null => {
      const mgr = serverManagers
        .entries()
        .find((e) => e.serverId === serverId)?.manager;
      if (!mgr || mgr.getStatus() !== "running") return null;
      const gameType =
        servers.list().find((s) => s.id === serverId)?.gameType ?? "palworld";

      if (gameType === "valheim") {
        const url = serverConfigs.get(serverId).valheimConfig.odinEyeUrl;
        return url ? new OdinEyeApiClient(url) : null;
      }
      const serverPath = getServerPath(serverId);
      if (gameType === "ark") {
        // ListPlayers en RCON, seulement si RCON est activé dans l'INI.
        // `ctx` est créé plus bas, mais ce client n'est demandé qu'au suivi.
        return serverPath ? arkRconClient(ctx, serverId) : null;
      }
      if (gameType === "armareforger") {
        const rcon = serverPath ? readRcon(serverPath) : null;
        return rcon ? new ArmaReforgerRconClient(rcon) : null;
      }
      if (gameType !== "palworld") return null;

      if (!serverPath) return null;
      try {
        const cfg = configParser.read(serverPath);
        if (!cfg.RESTAPIEnabled) return null;
        return new PalworldApiClient(
          Number(cfg.RESTAPIPort ?? 8212),
          String(cfg.AdminPassword ?? ""),
        );
      } catch {
        return null;
      }
    };

  // Page Serveurs (confirmation d'une action groupée) : liste à jour du
  // dernier passage du suivi (30 s au plus).
  const getOnlinePlayers = (serverId: string): number | null => {
    if (getApiClientForServer(serverId)() === null) return null;
    return playerHistories
      .getOrCreate(serverId)
      .list()
      .filter((entry) => entry.online).length;
  };

  const trackedServers = new Set<string>();
  setInterval(() => {
    const currentIds = new Set<string>();
    for (const server of servers.list()) {
      currentIds.add(server.id);
      const mgr = serverManagers
        .entries()
        .find((e) => e.serverId === server.id)?.manager;
      const shouldTrack = !!mgr && mgr.getStatus() === "running";
      const isTracked = trackedServers.has(server.id);
      if (shouldTrack && !isTracked) {
        // ARK : profil du joueur parti sauvegardé (si l'option est active).
        playerHistories
          .getOrCreate(server.id)
          .start(getApiClientForServer(server.id), {
            onLeave: (entry) =>
              backupProfileAfterLeave(ctx, server.id, entry.userId),
          });
        trackedServers.add(server.id);
      } else if (!shouldTrack && isTracked) {
        playerHistories.getOrCreate(server.id).stop();
        trackedServers.delete(server.id);
      }
    }
    // Nettoie le suivi d'un serveur supprimé entre deux ticks.
    for (const id of trackedServers) {
      if (!currentIds.has(id)) trackedServers.delete(id);
    }
  }, 5000);

  // Reprend les serveurs déjà lancés (processus associé à chaque serveur par
  // son nom et son dossier). Pas en dev sur le dossier de données de l'app
  // installée (NEXUM_USER_DATA_DIR qui le désigne, `usesInstalledAppData`) :
  // sans verrou d'instance, le dev adoptait les VRAIS serveurs de l'app
  // installée, deux Nexum pilotaient alors le même processus (issue #144).
  // NEXUM_DEV_ADOPT=1 pour tester l'adoption elle-même. Build QA : ses
  // serveurs sont ceux de l'app installée (données copiées), jamais
  // d'adoption non plus.
  const skipAdoption =
    (isQaBuild || (!app.isPackaged && usesInstalledAppData())) &&
    process.env.NEXUM_DEV_ADOPT !== "1";
  if (skipAdoption)
    console.log(
      "[Nexum] Serveurs de l'app installée (dev ou build QA) : adoption des serveurs en cours désactivée (NEXUM_DEV_ADOPT=1 pour la forcer).",
    );
  const adoption = skipAdoption
    ? Promise.resolve()
    : serverManagers.tryAdoptAll(broadcastLog).catch(() => {});

  const ctx: IpcContext = {
    app,
    store,
    servers,
    serverManagers,
    sessionLogs,
    requireActiveManager,
    steamcmd,
    configParser,
    astroConfigParser,
    systemMonitor,
    firewall,
    backup,
    restartScheduler,
    playerHistories,
    broadcastLog,
    getOnlinePlayers,
    getBackupDir,
    getRestartConfig,
    getStopConfig,
    getActiveServer,
    getActiveServerPath,
    setActiveServerPath,
    getServerConfig,
    updateServerConfig,
    removeServerConfig,
    getServerPath,
    getValheimConfig,
    updateValheimConfig,
    getAstroneerConfig,
    updateAstroneerConfig,
    getDragonwildsConfig,
    updateDragonwildsConfig,
    getEnshroudedConfig,
    updateEnshroudedConfig,
    getArkConfig,
    updateArkConfig,
    getArmaReforgerConfig,
    updateArmaReforgerConfig,
    getModsDataDir,
  };

  // Serveurs marqués « démarrage automatique » : après l'adoption, pour ne
  // pas relancer un serveur déjà en cours (voir server/startServer.ts).
  adoption.then(() => autoStartServers(ctx, broadcastLog)).catch(() => {});
  // Serveurs adoptés (Dragonwilds : le `…-Shipping.exe` survit à Nexum) :
  // priorité et cœurs réappliqués, ou remis par défaut.
  adoption
    .then(() => {
      for (const server of servers.list())
        if (serverManagers.getOrCreate(server.id).getStatus() === "running")
          scheduleProcessTuning(ctx, server.id, { adopted: true });
    })
    .catch(() => {});
  registerCrashRestart(ctx);
  // Surveillance : démarrage bloqué (ligne « prêt » du jeu), RAM (graphe du
  // Dashboard et limite).
  startStuckStartWatch(ctx);
  startRamSampler(ctx);
  startSchedulers(ctx, intervalSchedulers);

  registerMiscHandlers(ctx);
  registerShellHandlers();
  registerLogsHandlers(ctx);
  registerAutoUpdater(ctx.store, () =>
    confirmAndStopServers(ctx, BrowserWindow.getAllWindows()[0] ?? null),
  );
  registerSteamHandlers(ctx);
  registerServerHandlers(ctx);
  registerPalapiHandlers(ctx);
  registerFirewallHandlers(ctx);
  registerBackupHandlers(ctx);
  registerScheduleHandlers(ctx);
  registerBulkHandlers(ctx);
  registerPlayersHandlers(ctx);
  registerServersHandlers(ctx, servers);
  registerTransferHandlers(ctx);
  registerValheimHandlers(ctx);
  registerValheimModsHandlers(ctx);
  registerAstroneerHandlers(ctx);
  registerDragonwildsHandlers(ctx);
  registerDragonwildsWorldHandlers(ctx);
  registerEnshroudedHandlers(ctx);
  registerArmaReforgerHandlers(ctx);
  registerArmaReforgerModsHandlers(ctx);
  registerArmaReforgerModChangesHandlers(ctx);
  registerArmaReforgerModSettingsHandlers(ctx);
  registerArmaReforgerRawConfigHandlers(ctx);
  registerArmaReforgerModFilesHandlers(ctx);
  registerArmaReforgerModsCleanupHandlers(ctx);
  registerArmaReforgerRconHandlers(ctx);
  registerArkHandlers(ctx);
  registerArkModsHandlers(ctx);
  registerArkModsCleanupHandlers(ctx);
  registerArkSettingsHandlers(ctx);
  registerArkLaunchImportHandlers(ctx);
  registerArkCopyHandlers(ctx);
  registerArkServerApiHandlers(ctx);
  registerArkProfileHandlers(ctx);
  registerConfigBackupHandlers(ctx);
  return ctx;
}
