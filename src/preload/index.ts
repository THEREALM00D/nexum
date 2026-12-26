import { contextBridge, ipcRenderer, type IpcRendererEvent } from "electron";
import type {
  LaunchArgsConfig,
  AppUpdateStatus,
  BackupConfig,
  FirewallNamedRule,
  GameType,
  GameUpdateNotice,
  ModUpdateNotice,
  AutoRestartGaveUpNotice,
  AutoStartFailedNotice,
  InstallBatch,
  ModInstallProgress,
  ModRegistry,
  RestartConfig,
  BulkAction,
  WatchdogEvent,
  BulkRun,
  SelectFolderOptions,
  ServerArchiveImportChoice,
  SettingsImportChoice,
  TransferServerPaths,
} from "../shared/types";

const api = {
  // Window controls
  window: {
    minimize: () => ipcRenderer.invoke("window:minimize"),
    maximize: () => ipcRenderer.invoke("window:maximize"),
    close: () => ipcRenderer.invoke("window:close"),
    isMaximized: () => ipcRenderer.invoke("window:isMaximized"),
    onMaximizedChange: (cb: (maximized: boolean) => void) => {
      const listener = (_e: IpcRendererEvent, maximized: boolean) =>
        cb(maximized);
      ipcRenderer.on("window:maximizedChanged", listener);
      return () =>
        ipcRenderer.removeListener("window:maximizedChanged", listener);
    },
  },
  // App config
  config: {
    getServerPath: () => ipcRenderer.invoke("config:getServerPath"),
    setServerPath: (path: string) =>
      ipcRenderer.invoke("config:setServerPath", path),
  },
  update: {
    getCurrentVersion: () => ipcRenderer.invoke("update:getCurrentVersion"),
    getStatus: () => ipcRenderer.invoke("update:getStatus"),
    check: () => ipcRenderer.invoke("update:check"),
    download: () => ipcRenderer.invoke("update:download"),
    install: () => ipcRenderer.invoke("update:install"),
    getBetaUpdates: () => ipcRenderer.invoke("update:getBetaUpdates"),
    setBetaUpdates: (enabled: boolean) =>
      ipcRenderer.invoke("update:setBetaUpdates", enabled),
    onStatus: (cb: (status: AppUpdateStatus) => void) => {
      // Retirer CE listener seulement : l'indicateur est monté deux fois
      // (Sidebar + Paramètres) ; un removeAllListeners en quittant Paramètres
      // coupait aussi celui de la Sidebar, qui ne réagissait plus au clic.
      const listener = (_e: IpcRendererEvent, status: AppUpdateStatus) =>
        cb(status);
      ipcRenderer.on("update:status", listener);
      return () => ipcRenderer.removeListener("update:status", listener);
    },
  },
  // Multi-serveur
  servers: {
    list: () => ipcRenderer.invoke("servers:list"),
    getActive: () => ipcRenderer.invoke("servers:getActive"),
    setActive: (id: string | null) =>
      ipcRenderer.invoke("servers:setActive", id),
    create: (input: {
      name: string;
      path: string;
      gameType?: GameType;
      color?: string | null;
    }) => ipcRenderer.invoke("servers:create", input),
    update: (
      id: string,
      patch: Partial<{
        name: string;
        path: string;
        gameType: GameType;
        color: string | null;
      }>,
    ) => ipcRenderer.invoke("servers:update", id, patch),
    delete: (id: string) => ipcRenderer.invoke("servers:delete", id),
    detectGameType: (path: string): Promise<GameType | null> =>
      ipcRenderer.invoke("servers:detectGameType", path),
    hasExpectedExe: (path: string, gameType: GameType): Promise<boolean> =>
      ipcRenderer.invoke("servers:hasExpectedExe", path, gameType),
  },
  // SteamCMD
  steamcmd: {
    isInstalled: () => ipcRenderer.invoke("steamcmd:isInstalled"),
    install: () => ipcRenderer.invoke("steamcmd:install"),
    installGame: (gameType: GameType, path: string) =>
      ipcRenderer.invoke("steamcmd:installGame", gameType, path),
    updateGame: () => ipcRenderer.invoke("steamcmd:updateGame"),
    checkForUpdate: () => ipcRenderer.invoke("steamcmd:checkForUpdate"),
    verifyFiles: (serverId: string) =>
      ipcRenderer.invoke("steamcmd:verifyFiles", serverId),
    installInfo: (serverId: string) =>
      ipcRenderer.invoke("steamcmd:installInfo", serverId),
    onProgress: (cb: (msg: string) => void) => {
      ipcRenderer.on("steamcmd:progress", (_e, msg) => cb(msg));
      return () => ipcRenderer.removeAllListeners("steamcmd:progress");
    },
  },
  // Server (tous les handlers acceptent un serverId optionnel — par défaut actif)
  server: {
    start: (serverId?: string) => ipcRenderer.invoke("server:start", serverId),
    stop: (serverId?: string) => ipcRenderer.invoke("server:stop", serverId),
    restart: (serverId?: string) =>
      ipcRenderer.invoke("server:restart", serverId),
    getStatus: () => ipcRenderer.invoke("server:status"),
    getJoinInfo: (serverId?: string) =>
      ipcRenderer.invoke("server:getJoinInfo", serverId),
    getPublicIp: () => ipcRenderer.invoke("server:getPublicIp"),
    getCapabilities: (serverId: string) =>
      ipcRenderer.invoke("server:capabilities", serverId),
    saveNow: (serverId: string) =>
      ipcRenderer.invoke("server:saveNow", serverId),
    sendMessage: (serverId: string, message: string) =>
      ipcRenderer.invoke("server:sendMessage", serverId, message),
    kill: (serverId: string) => ipcRenderer.invoke("server:kill", serverId),
    getWatchdogEvent: (serverId: string) =>
      ipcRenderer.invoke("server:watchdogEvent", serverId),
    dismissWatchdogEvent: (serverId: string) =>
      ipcRenderer.invoke("server:dismissWatchdogEvent", serverId),
    onWatchdog: (callback: (event: WatchdogEvent) => void) => {
      const listener = (_event: IpcRendererEvent, event: WatchdogEvent) =>
        callback(event);
      ipcRenderer.on("server:watchdog", listener);
      return () => ipcRenderer.removeListener("server:watchdog", listener);
    },
    getStatuses: () => ipcRenderer.invoke("server:statuses"),
    getLaunchArgs: (serverId?: string) =>
      ipcRenderer.invoke("server:getLaunchArgs", serverId),
    setLaunchArgs: (config: LaunchArgsConfig, serverId?: string) =>
      ipcRenderer.invoke("server:setLaunchArgs", config, serverId),
    onLog: (cb: (event: { serverId: string; line: string }) => void) => {
      ipcRenderer.on("server:log", (_e, event) => cb(event));
      return () => ipcRenderer.removeAllListeners("server:log");
    },
    // Nouvelle session de log (démarrage du serveur) : la vue repart de zéro.
    onLogSession: (cb: (event: { serverId: string }) => void) => {
      ipcRenderer.on("server:logSession", (_e, event) => cb(event));
      return () => ipcRenderer.removeAllListeners("server:logSession");
    },
    // Vérification faite au démarrage : une version plus récente du jeu existe.
    onGameUpdateAvailable: (cb: (notice: GameUpdateNotice) => void) => {
      ipcRenderer.on("server:gameUpdateAvailable", (_e, notice) => cb(notice));
      return () => ipcRenderer.removeAllListeners("server:gameUpdateAvailable");
    },
    onModUpdatesAvailable: (cb: (notice: ModUpdateNotice) => void) => {
      ipcRenderer.on("valheim:modUpdatesAvailable", (_e, notice) => cb(notice));
      return () =>
        ipcRenderer.removeAllListeners("valheim:modUpdatesAvailable");
    },
    onAutoRestartGaveUp: (cb: (notice: AutoRestartGaveUpNotice) => void) => {
      const listener = (
        _e: IpcRendererEvent,
        notice: AutoRestartGaveUpNotice,
      ) => cb(notice);
      ipcRenderer.on("server:autoRestartGaveUp", listener);
      return () =>
        ipcRenderer.removeListener("server:autoRestartGaveUp", listener);
    },
    onAutoStartFailed: (callback: (notice: AutoStartFailedNotice) => void) => {
      const listener = (
        _event: IpcRendererEvent,
        notice: AutoStartFailedNotice,
      ) => callback(notice);
      ipcRenderer.on("server:autoStartFailed", listener);
      return () =>
        ipcRenderer.removeListener("server:autoStartFailed", listener);
    },
  },
  // Palworld config (serverId optionnel — par défaut actif)
  palconfig: {
    read: (serverId?: string) => ipcRenderer.invoke("palconfig:read", serverId),
    write: (settings: Record<string, unknown>, serverId?: string) =>
      ipcRenderer.invoke("palconfig:write", settings, serverId),
  },
  // Monitor
  monitor: {
    getStats: () => ipcRenderer.invoke("monitor:getStats"),
    startPolling: () => ipcRenderer.invoke("monitor:startPolling"),
    stopPolling: () => ipcRenderer.invoke("monitor:stopPolling"),
    onStats: (cb: (stats: unknown) => void) => {
      ipcRenderer.on("monitor:stats", (_e, stats) => cb(stats));
      return () => ipcRenderer.removeAllListeners("monitor:stats");
    },
    getRamHistory: (serverId: string) =>
      ipcRenderer.invoke("monitor:ramHistory", serverId),
    onRamReading: (callback: () => void) => {
      const listener = () => callback();
      ipcRenderer.on("monitor:ramReading", listener);
      return () => ipcRenderer.removeListener("monitor:ramReading", listener);
    },
  },
  // Firewall
  firewall: {
    isAdmin: () => ipcRenderer.invoke("firewall:isAdmin"),
    checkNamedRules: (rules: FirewallNamedRule[]) =>
      ipcRenderer.invoke("firewall:checkNamedRules", rules),
    applyNamedRules: (rules: FirewallNamedRule[]) =>
      ipcRenderer.invoke("firewall:applyNamedRules", rules),
    removeNamedRules: (rules: FirewallNamedRule[]) =>
      ipcRenderer.invoke("firewall:removeNamedRules", rules),
    scanExistingRules: (serverId: string, shownRules: FirewallNamedRule[]) =>
      ipcRenderer.invoke("firewall:scanExistingRules", serverId, shownRules),
    replaceExistingRules: (
      serverId: string,
      shownRules: FirewallNamedRule[],
      ids: string[],
      rulesToCreate: FirewallNamedRule[],
    ) =>
      ipcRenderer.invoke(
        "firewall:replaceExistingRules",
        serverId,
        shownRules,
        ids,
        rulesToCreate,
      ),
    listCustomRules: () => ipcRenderer.invoke("firewall:listCustomRules"),
    createCustomRule: (name: string, port: number, protocol: "TCP" | "UDP") =>
      ipcRenderer.invoke("firewall:createCustomRule", name, port, protocol),
    deleteCustomRule: (name: string, protocol: "TCP" | "UDP") =>
      ipcRenderer.invoke("firewall:deleteCustomRule", name, protocol),
  },
  // Palworld REST API
  palapi: {
    getInfo: () => ipcRenderer.invoke("palapi:getInfo"),
    getPlayers: () => ipcRenderer.invoke("palapi:getPlayers"),
    getMetrics: () => ipcRenderer.invoke("palapi:getMetrics"),
    announce: (message: string) =>
      ipcRenderer.invoke("palapi:announce", message),
    kick: (userid: string, message?: string) =>
      ipcRenderer.invoke("palapi:kick", userid, message),
    ban: (userid: string, message?: string) =>
      ipcRenderer.invoke("palapi:ban", userid, message),
    unban: (userid: string) => ipcRenderer.invoke("palapi:unban", userid),
    shutdown: (waittime: number, message?: string) =>
      ipcRenderer.invoke("palapi:shutdown", waittime, message),
  },
  // Player history
  players: {
    getHistory: () => ipcRenderer.invoke("players:getHistory"),
    clearHistory: () => ipcRenderer.invoke("players:clearHistory"),
    removeEntry: (userId: string) =>
      ipcRenderer.invoke("players:removeEntry", userId),
  },
  // Backups
  backup: {
    getConfig: () => ipcRenderer.invoke("backup:getConfig"),
    setConfig: (cfg: BackupConfig) =>
      ipcRenderer.invoke("backup:setConfig", cfg),
    list: () => ipcRenderer.invoke("backup:list"),
    create: () => ipcRenderer.invoke("backup:create"),
    beforeUpdate: (serverId?: string) =>
      ipcRenderer.invoke("backup:beforeUpdate", serverId),
    restoreInfo: (backupPath: string) =>
      ipcRenderer.invoke("backup:restoreInfo", backupPath),
    restore: (backupPath: string) =>
      ipcRenderer.invoke("backup:restore", backupPath),
    delete: (backupPath: string) =>
      ipcRenderer.invoke("backup:delete", backupPath),
    setLock: (backupPath: string, locked: boolean, note: string) =>
      ipcRenderer.invoke("backup:setLock", backupPath, locked, note),
  },
  // Scheduler
  schedule: {
    getRestart: () => ipcRenderer.invoke("schedule:getRestart"),
    setRestart: (cfg: RestartConfig) =>
      ipcRenderer.invoke("schedule:setRestart", cfg),
  },
  // Actions groupées (page Serveurs)
  bulk: {
    run: (action: BulkAction, warnPlayers: boolean, serverIds?: string[]) =>
      ipcRenderer.invoke("bulk:run", action, warnPlayers, serverIds),
    get: () => ipcRenderer.invoke("bulk:get"),
    stopAfterCurrent: () => ipcRenderer.invoke("bulk:stopAfterCurrent"),
    dismiss: () => ipcRenderer.invoke("bulk:dismiss"),
    onlinePlayers: () => ipcRenderer.invoke("bulk:onlinePlayers"),
    onChange: (callback: (run: BulkRun) => void) => {
      const listener = (_event: IpcRendererEvent, run: BulkRun) =>
        callback(run);
      ipcRenderer.on("servers:bulk:changed", listener);
      return () => ipcRenderer.removeListener("servers:bulk:changed", listener);
    },
  },
  // Shell
  shell: {
    openPath: (path: string) => ipcRenderer.invoke("shell:openPath", path),
    openFolder: (path: string, serverRoot?: string) =>
      ipcRenderer.invoke("shell:openFolder", path, serverRoot),
    openExternal: (url: string) =>
      ipcRenderer.invoke("shell:openExternal", url),
    showItemInFolder: (path: string) =>
      ipcRenderer.invoke("shell:showItemInFolder", path),
  },
  // Export du log serveur (page Logs)
  logs: {
    saveToFile: (content: string, defaultName: string) =>
      ipcRenderer.invoke("logs:saveToFile", content, defaultName),
    listSessions: (serverId?: string) =>
      ipcRenderer.invoke("logs:listSessions", serverId),
    readSession: (name: string, serverId?: string, forDisplay?: boolean) =>
      ipcRenderer.invoke("logs:readSession", name, serverId, forDisplay),
    openDir: (serverId?: string) =>
      ipcRenderer.invoke("logs:openDir", serverId),
  },
  // Dialog
  dialog: {
    selectFolder: (options?: SelectFolderOptions) =>
      ipcRenderer.invoke("dialog:selectFolder", options),
    selectFile: (
      filters?: { name: string; extensions: string[] }[],
      defaultPath?: string,
    ) => ipcRenderer.invoke("dialog:selectFile", filters, defaultPath),
  },
  // Valheim config (serverId optionnel — par défaut actif)
  valheim: {
    getConfig: (serverId?: string) =>
      ipcRenderer.invoke("valheim:getConfig", serverId),
    setConfig: (cfg: Record<string, unknown>, serverId?: string) =>
      ipcRenderer.invoke("valheim:setConfig", cfg, serverId),
    openSaveFolder: (customSavedir: string) =>
      ipcRenderer.invoke("valheim:openSaveFolder", customSavedir),
    getDefaultDataDir: () => ipcRenderer.invoke("valheim:getDefaultDataDir"),
    listExistingWorlds: (customSavedir: string) =>
      ipcRenderer.invoke("valheim:listExistingWorlds", customSavedir),
    testOdinEye: (url?: string, serverId?: string) =>
      ipcRenderer.invoke("valheim:testOdinEye", url, serverId),
    mods: {
      // Parcourir un registre (public, sans clé API)
      getTrending: (registry: ModRegistry, offset?: number) =>
        ipcRenderer.invoke("valheim:mods:getTrending", registry, offset),
      getLatestAdded: (registry: ModRegistry, offset?: number) =>
        ipcRenderer.invoke("valheim:mods:getLatestAdded", registry, offset),
      getLatestUpdated: (registry: ModRegistry, offset?: number) =>
        ipcRenderer.invoke("valheim:mods:getLatestUpdated", registry, offset),
      search: (registry: ModRegistry, query: string, offset?: number) =>
        ipcRenderer.invoke("valheim:mods:search", registry, query, offset),
      getModFiles: (registry: ModRegistry, namespace: string, name: string) =>
        ipcRenderer.invoke(
          "valheim:mods:getModFiles",
          registry,
          namespace,
          name,
        ),
      // Gestion locale
      detectBepInEx: (serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:detectBepInEx", serverId),
      list: (serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:list", serverId),
      remove: (modId: number, serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:remove", modId, serverId),
      toggle: (modId: number, enabled: boolean, serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:toggle", modId, enabled, serverId),
      installBepInEx: (serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:installBepInEx", serverId),
      installMod: (
        registry: ModRegistry,
        code: string,
        serverId?: string,
        batch?: InstallBatch,
      ) =>
        ipcRenderer.invoke(
          "valheim:mods:installMod",
          registry,
          code,
          serverId,
          batch,
        ),
      // Mods d'un serveur importé depuis un autre PC
      getPending: (serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:getPending", serverId),
      installPending: (serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:installPending", serverId),
      dismissPending: (serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:dismissPending", serverId),
      shareModpack: (serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:shareModpack", serverId),
      importProfile: (base64Code: string, serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:importProfile", base64Code, serverId),
      importProfileFile: (filePath: string, serverId?: string) =>
        ipcRenderer.invoke(
          "valheim:mods:importProfileFile",
          filePath,
          serverId,
        ),
      openPluginsFolder: (serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:openPluginsFolder", serverId),
      openConfigFolder: (serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:openConfigFolder", serverId),
      getMissingDeps: (
        registry: ModRegistry,
        namespace: string,
        name: string,
        installedCodes: string[],
      ) =>
        ipcRenderer.invoke(
          "valheim:mods:getMissingDeps",
          registry,
          namespace,
          name,
          installedCodes,
        ),
      checkUpdates: (entries: { code: string; registry: ModRegistry }[]) =>
        ipcRenderer.invoke("valheim:mods:checkUpdates", entries),
      listConfigFiles: (serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:listConfigFiles", serverId),
      readConfigFile: (fileName: string, serverId?: string) =>
        ipcRenderer.invoke("valheim:mods:readConfigFile", fileName, serverId),
      writeConfigFile: (fileName: string, content: string, serverId?: string) =>
        ipcRenderer.invoke(
          "valheim:mods:writeConfigFile",
          fileName,
          content,
          serverId,
        ),
      onProgress: (
        callback: (
          progress: ModInstallProgress,
          serverId: string | null,
        ) => void,
      ) => {
        ipcRenderer.on(
          "valheim:mods:progress",
          (
            _event,
            payload: { serverId: string | null; progress: ModInstallProgress },
          ) => callback(payload.progress, payload.serverId),
        );
        return () => ipcRenderer.removeAllListeners("valheim:mods:progress");
      },
    },
    getAdminList: (serverId?: string) =>
      ipcRenderer.invoke("valheim:getAdminList", serverId),
    setAdminList: (list: string[], serverId?: string) =>
      ipcRenderer.invoke("valheim:setAdminList", list, serverId),
    getBannedList: (serverId?: string) =>
      ipcRenderer.invoke("valheim:getBannedList", serverId),
    setBannedList: (list: string[], serverId?: string) =>
      ipcRenderer.invoke("valheim:setBannedList", list, serverId),
    getPermittedList: (serverId?: string) =>
      ipcRenderer.invoke("valheim:getPermittedList", serverId),
    setPermittedList: (list: string[], serverId?: string) =>
      ipcRenderer.invoke("valheim:setPermittedList", list, serverId),
  },
  // Astroneer (serverId optionnel — par défaut actif)
  astroneer: {
    getConfig: (serverId?: string) =>
      ipcRenderer.invoke("astroneer:getConfig", serverId),
    setConfig: (cfg: Record<string, unknown>, serverId?: string) =>
      ipcRenderer.invoke("astroneer:setConfig", cfg, serverId),
  },
  // Astroneer .ini config (Engine.ini + AstroServerSettings.ini)
  astroconfig: {
    read: (serverId?: string) =>
      ipcRenderer.invoke("astroconfig:read", serverId),
    write: (settings: Record<string, unknown>, serverId?: string) =>
      ipcRenderer.invoke("astroconfig:write", settings, serverId),
  },
  // RuneScape: Dragonwilds (serveur actif) — config de lancement et mondes
  dragonwilds: {
    getConfig: () => ipcRenderer.invoke("dragonwilds:getConfig"),
    setConfig: (patch: Record<string, unknown>) =>
      ipcRenderer.invoke("dragonwilds:setConfig", patch),
    listWorlds: () => ipcRenderer.invoke("dragonwilds:listWorlds"),
    useWorld: (name: string) =>
      ipcRenderer.invoke("dragonwilds:useWorld", name),
    importWorld: (sourcePath: string) =>
      ipcRenderer.invoke("dragonwilds:importWorld", sourcePath),
  },
  // DedicatedServer.ini fusionné avec ports / mot de passe admin / args
  dragonwildsconfig: {
    read: () => ipcRenderer.invoke("dragonwildsconfig:read"),
    write: (settings: Record<string, unknown>) =>
      ipcRenderer.invoke("dragonwildsconfig:write", settings),
  },
  // GameUserSettings.ini (clés gérées) fusionné avec la ligne de commande
  arkconfig: {
    read: () => ipcRenderer.invoke("arkconfig:read"),
    write: (settings: Record<string, unknown>) =>
      ipcRenderer.invoke("arkconfig:write", settings),
  },
  // Réglages de jeu et fichiers bruts de la page Config ARK (serverId explicite)
  arkSettings: {
    read: (serverId: string) =>
      ipcRenderer.invoke("ark:settings:read", serverId),
    write: (serverId: string, changes: unknown[]) =>
      ipcRenderer.invoke("ark:settings:write", serverId, changes),
    readLists: (serverId: string) =>
      ipcRenderer.invoke("ark:lists:read", serverId),
    writeList: (serverId: string, list: string, data: unknown) =>
      ipcRenderer.invoke("ark:lists:write", serverId, list, data),
    readRaw: (serverId: string, file: string) =>
      ipcRenderer.invoke("ark:rawIni:read", serverId, file),
    writeRaw: (serverId: string, file: string, text: string) =>
      ipcRenderer.invoke("ark:rawIni:write", serverId, file, text),
  },
  // Import de la ligne de lancement d'un serveur ARK existant
  arkLaunchImport: {
    fromLog: (serverPath: string, serverId: string | null) =>
      ipcRenderer.invoke("ark:launchImport:fromLog", serverPath, serverId),
    fromScript: (path: string) =>
      ipcRenderer.invoke("ark:launchImport:fromScript", path),
    preview: (serverPath: string, line: string, serverId: string | null) =>
      ipcRenderer.invoke(
        "ark:launchImport:preview",
        serverPath,
        line,
        serverId,
      ),
    apply: (serverId: string, line: string, saveDirectory: string) =>
      ipcRenderer.invoke(
        "ark:launchImport:apply",
        serverId,
        line,
        saveDirectory,
      ),
  },
  // Copier les mods et réglages d'un serveur ARK vers d'autres
  arkCopy: {
    preview: (request: unknown) =>
      ipcRenderer.invoke("ark:copy:preview", request),
    apply: (request: unknown) => ipcRenderer.invoke("ark:copy:apply", request),
  },
  // ServerAPI d'un serveur ARK (section des Essentiels)
  arkServerApi: {
    get: (serverId: string) => ipcRenderer.invoke("ark:serverApi", serverId),
  },
  // Copies des fichiers de config du jeu (onglet Configuration des Sauvegardes)
  configBackup: {
    getConfig: (serverId: string) =>
      ipcRenderer.invoke("configBackup:getConfig", serverId),
    setConfig: (serverId: string, settings: unknown) =>
      ipcRenderer.invoke("configBackup:setConfig", serverId, settings),
    list: (serverId: string) =>
      ipcRenderer.invoke("configBackup:list", serverId),
    files: (serverId: string) =>
      ipcRenderer.invoke("configBackup:files", serverId),
    create: (serverId: string) =>
      ipcRenderer.invoke("configBackup:create", serverId),
    restore: (serverId: string, id: string) =>
      ipcRenderer.invoke("configBackup:restore", serverId, id),
    delete: (serverId: string, id: string) =>
      ipcRenderer.invoke("configBackup:delete", serverId, id),
    diff: (serverId: string, id: string) =>
      ipcRenderer.invoke("configBackup:diff", serverId, id),
  },
  // Profils des joueurs ARK : sauvegarde à part du monde (serverId explicite)
  arkProfiles: {
    getConfig: (serverId: string) =>
      ipcRenderer.invoke("ark:profiles:getConfig", serverId),
    setConfig: (serverId: string, config: unknown) =>
      ipcRenderer.invoke("ark:profiles:setConfig", serverId, config),
    list: (serverId: string) =>
      ipcRenderer.invoke("ark:profiles:list", serverId),
    backupNow: (serverId: string) =>
      ipcRenderer.invoke("ark:profiles:backupNow", serverId),
    restore: (serverId: string, eosId: string, versionId: string) =>
      ipcRenderer.invoke("ark:profiles:restore", serverId, eosId, versionId),
  },
  // Mods CurseForge d'un serveur ARK (serverId explicite)
  arkMods: {
    get: (serverId: string) => ipcRenderer.invoke("ark:mods:get", serverId),
    add: (serverId: string, id: number) =>
      ipcRenderer.invoke("ark:mods:add", serverId, id),
    set: (serverId: string, mods: unknown[]) =>
      ipcRenderer.invoke("ark:mods:set", serverId, mods),
    takeFromArgs: (serverId: string) =>
      ipcRenderer.invoke("ark:mods:takeFromArgs", serverId),
    search: (params: unknown) => ipcRenderer.invoke("ark:mods:search", params),
    categories: () => ipcRenderer.invoke("ark:mods:categories"),
    cleanupPreview: (serverId: string) =>
      ipcRenderer.invoke("ark:mods:cleanupPreview", serverId),
    cleanup: (serverId: string) =>
      ipcRenderer.invoke("ark:mods:cleanup", serverId),
  },
  // Enshrouded (serveur actif) — arguments de Nexum et groupes d'utilisateurs
  enshrouded: {
    getConfig: () => ipcRenderer.invoke("enshrouded:getConfig"),
    setConfig: (patch: Record<string, unknown>) =>
      ipcRenderer.invoke("enshrouded:setConfig", patch),
    getGroups: () => ipcRenderer.invoke("enshrouded:getGroups"),
    setGroups: (groups: unknown[]) =>
      ipcRenderer.invoke("enshrouded:setGroups", groups),
  },
  // enshrouded_server.json (clés gérées) + arguments de Nexum
  enshroudedconfig: {
    read: () => ipcRenderer.invoke("enshroudedconfig:read"),
    write: (settings: Record<string, unknown>) =>
      ipcRenderer.invoke("enshroudedconfig:write", settings),
  },
  // config.json d'Arma Reforger (clés gérées) + arguments de Nexum
  armareforgerconfig: {
    read: () => ipcRenderer.invoke("armareforgerconfig:read"),
    write: (settings: Record<string, unknown>) =>
      ipcRenderer.invoke("armareforgerconfig:write", settings),
    modScenarios: () => ipcRenderer.invoke("armareforgerconfig:modScenarios"),
    readRaw: (serverId: string) =>
      ipcRenderer.invoke("armareforgerconfig:readRaw", serverId),
    writeRaw: (serverId: string, text: string, openedText: string) =>
      ipcRenderer.invoke(
        "armareforgerconfig:writeRaw",
        serverId,
        text,
        openedText,
      ),
  },
  // RCON d'un serveur Arma Reforger (liste des joueurs, serverId explicite)
  armareforgerrcon: {
    isEnabled: (serverId: string) =>
      ipcRenderer.invoke("armareforgerrcon:isEnabled", serverId),
    enable: (serverId: string) =>
      ipcRenderer.invoke("armareforgerrcon:enable", serverId),
  },
  // Mods du Workshop d'un serveur Arma Reforger (serverId explicite)
  armareforgermods: {
    list: (serverId: string, retryWorkshop: boolean) =>
      ipcRenderer.invoke("armareforgermods:list", serverId, retryWorkshop),
    add: (serverId: string, input: string) =>
      ipcRenderer.invoke("armareforgermods:add", serverId, input),
    remove: (serverId: string, modId: string) =>
      ipcRenderer.invoke("armareforgermods:remove", serverId, modId),
    setEnabled: (serverId: string, modId: string, enabled: boolean) =>
      ipcRenderer.invoke(
        "armareforgermods:setEnabled",
        serverId,
        modId,
        enabled,
      ),
    setVersion: (serverId: string, modId: string, version: string | null) =>
      ipcRenderer.invoke(
        "armareforgermods:setVersion",
        serverId,
        modId,
        version,
      ),
    search: (params: unknown, pageIndex: number) =>
      ipcRenderer.invoke("armareforgermods:search", params, pageIndex),
    cleanupPreview: (serverId: string) =>
      ipcRenderer.invoke("armareforgermods:cleanupPreview", serverId),
    cleanup: (serverId: string) =>
      ipcRenderer.invoke("armareforgermods:cleanup", serverId),
    readSettings: (serverId: string) =>
      ipcRenderer.invoke("armareforgermods:readSettings", serverId),
    writeSettings: (serverId: string, settings: Record<string, unknown>) =>
      ipcRenderer.invoke("armareforgermods:writeSettings", serverId, settings),
    listFiles: (serverId: string) =>
      ipcRenderer.invoke("armareforgermods:listFiles", serverId),
    readFile: (serverId: string, path: string) =>
      ipcRenderer.invoke("armareforgermods:readFile", serverId, path),
    writeFile: (
      serverId: string,
      path: string,
      text: string,
      openedText: string,
    ) =>
      ipcRenderer.invoke(
        "armareforgermods:writeFile",
        serverId,
        path,
        text,
        openedText,
      ),
  },
  // Changer de PC : export / import des réglages et d'un serveur
  transfer: {
    exportSettings: (includePasswords: boolean) =>
      ipcRenderer.invoke("transfer:exportSettings", includePasswords),
    previewSettings: (filePath: string) =>
      ipcRenderer.invoke("transfer:previewSettings", filePath),
    importSettings: (choice: SettingsImportChoice) =>
      ipcRenderer.invoke("transfer:importSettings", choice),
    exportServer: (serverId: string, includePasswords: boolean) =>
      ipcRenderer.invoke("transfer:exportServer", serverId, includePasswords),
    previewServer: (zipPath: string) =>
      ipcRenderer.invoke("transfer:previewServer", zipPath),
    serverImportConflicts: (token: string, paths: TransferServerPaths) =>
      ipcRenderer.invoke("transfer:serverImportConflicts", token, paths),
    importServer: (choice: ServerArchiveImportChoice) =>
      ipcRenderer.invoke("transfer:importServer", choice),
    cancelServerImport: (token: string) =>
      ipcRenderer.invoke("transfer:cancelServerImport", token),
  },
  // App
  app: {
    getVersion: () => ipcRenderer.invoke("app:getVersion"),
    getDevInstance: () => ipcRenderer.invoke("app:getDevInstance"),
    getCpuCount: () => ipcRenderer.invoke("system:cpuCount"),
    getLaunchAtLogin: () => ipcRenderer.invoke("app:getLaunchAtLogin"),
    getCloseToTray: () => ipcRenderer.invoke("app:getCloseToTray"),
    setCloseToTray: (enabled: boolean) =>
      ipcRenderer.invoke("app:setCloseToTray", enabled),
    setLanguage: (lang: string) => ipcRenderer.invoke("app:setLanguage", lang),
    rendererReady: () => ipcRenderer.send("app:rendererReady"),
    setLaunchAtLogin: (enabled: boolean) =>
      ipcRenderer.invoke("app:setLaunchAtLogin", enabled),
    installDirConflict: (path: string, basePath?: string) =>
      ipcRenderer.invoke("app:installDirConflict", path, basePath),
  },
};

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld("api", api);
  } catch (error) {
    console.error(error);
  }
} else {
  // @ts-ignore -- contextIsolation désactivé (fallback dev), window.api n'existe pas dans les types globaux
  window.api = api;
}
