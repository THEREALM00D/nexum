import {
  ipcMain,
  BrowserWindow,
  dialog,
  type OpenDialogOptions,
  type OpenDialogReturnValue,
  type WebContents,
} from "electron/main";
import { setLanguage } from "../../i18n/language";
import { markRendererReady } from "../rendererEvents";
import { cpus } from "os";
import type { IpcContext } from "../context";
import { getRamHistory } from "../../monitor/ramHistory";
import type {
  CloseToTrayState,
  SelectFolderOptions,
} from "../../../shared/types";
import { relativeToBase, startFolder } from "../../utils/folderDialog";
import {
  getLaunchAtLogin,
  setLaunchAtLogin,
} from "../../startup/launchAtLogin";
import { getDevInstance } from "../../startup/devInstance";
import { installDirConflict } from "../../utils/installDir";
import {
  closeToTrayEnabled,
  closeToTraySupported,
} from "../../tray/windowLifecycle";

export function registerMiscHandlers(ctx: IpcContext): void {
  // Window controls
  ipcMain.handle("window:minimize", () => {
    BrowserWindow.getFocusedWindow()?.minimize();
  });
  ipcMain.handle("window:maximize", () => {
    const win = BrowserWindow.getFocusedWindow();
    if (win?.isMaximized()) win.unmaximize();
    else win?.maximize();
  });
  ipcMain.handle(
    "window:isMaximized",
    (event) =>
      BrowserWindow.fromWebContents(event.sender)?.isMaximized() ?? false,
  );
  ipcMain.handle("window:close", () => {
    BrowserWindow.getFocusedWindow()?.close();
  });

  // Dialog : modal sur la fenêtre qui le demande
  const showOpenDialog = (
    sender: WebContents,
    options: OpenDialogOptions,
  ): Promise<OpenDialogReturnValue> => {
    const window = BrowserWindow.fromWebContents(sender);
    return window
      ? dialog.showOpenDialog(window, options)
      : dialog.showOpenDialog(options);
  };

  ipcMain.handle(
    "dialog:selectFolder",
    async (event, options: SelectFolderOptions = {}) => {
      const result = await showOpenDialog(event.sender, {
        properties: ["openDirectory"],
        defaultPath: startFolder(options.defaultPath, options.basePath),
      });
      if (result.canceled || !result.filePaths[0]) return null;
      const picked = result.filePaths[0];
      return options.relativeToBase && options.basePath
        ? relativeToBase(picked, options.basePath)
        : picked;
    },
  );

  ipcMain.handle(
    "dialog:selectFile",
    async (
      event,
      filters?: { name: string; extensions: string[] }[],
      defaultPath?: string,
    ) => {
      const result = await showOpenDialog(event.sender, {
        properties: ["openFile"],
        filters,
        defaultPath,
      });
      return result.canceled ? null : result.filePaths[0];
    },
  );

  // App
  ipcMain.handle("app:getVersion", () => ctx.app.getVersion());
  ipcMain.handle("app:getDevInstance", () => getDevInstance());
  // Cœurs logiques de ce PC (dialogue du serveur, section Processeur).
  ipcMain.handle("system:cpuCount", () => cpus().length);
  ipcMain.handle("app:getLaunchAtLogin", () => getLaunchAtLogin());
  // Fermer la fenêtre = rester dans la zone de notification (voir
  // tray/windowLifecycle.ts). Non supporté en dev et en build QA.
  const closeToTrayState = (): CloseToTrayState => ({
    supported: closeToTraySupported(),
    enabled: closeToTrayEnabled(ctx),
  });
  ipcMain.handle("app:getCloseToTray", () => closeToTrayState());
  ipcMain.handle("app:setCloseToTray", (_, enabled: boolean) => {
    if (closeToTraySupported()) ctx.store.set("closeToTray", enabled);
    return closeToTrayState();
  });
  // Le renderer a posé ses écouteurs et lu la liste des serveurs : les
  // événements mis en file pendant son chargement partent (`rendererEvents.ts`).
  ipcMain.on("app:rendererReady", () => markRendererReady());

  // Langue de l'UI, pour les textes écrits par le main (menu de l'icône,
  // lignes [Manager] des logs, progression de SteamCMD) : le main n'a pas i18n.
  ipcMain.handle("app:setLanguage", (_, lang: string) => {
    if (lang === "fr" || lang === "en") ctx.store.set("language", lang);
    setLanguage(lang);
  });
  ipcMain.handle("app:setLaunchAtLogin", (_, enabled: boolean) =>
    setLaunchAtLogin(enabled),
  );
  // Dossier choisi par l'utilisateur rangé dans le dossier d'installation ?
  ipcMain.handle(
    "app:installDirConflict",
    (_, path: string, basePath?: string) => installDirConflict(path, basePath),
  );

  // Persistent config (legacy compat : retourne/configure le serveur actif)
  ipcMain.handle("config:getServerPath", () => ctx.getActiveServerPath());
  ipcMain.handle("config:setServerPath", (_, path: string) => {
    ctx.setActiveServerPath(path);
  });

  // System monitoring — RAM et uptime du processus du serveur actif, retrouvé
  // par son PID. La liste des processus (coûteuse sous Windows) n'est lue que
  // si ce serveur tourne : sinon RAM du jeu et uptime serveur valent 0.
  const activeServerPid = () => {
    const mgr = ctx.serverManagers.getActive();
    const status = mgr?.getStatus() ?? "stopped";
    if (status === "stopped" || status === "crashed") return null;
    return mgr?.getPid() ?? null;
  };
  ipcMain.handle("monitor:getStats", () =>
    ctx.systemMonitor.getStats(activeServerPid()),
  );
  ipcMain.handle("monitor:startPolling", (event) => {
    const sender = event.sender;
    ctx.systemMonitor.startPolling(
      2000,
      (stats) => {
        if (!sender.isDestroyed()) sender.send("monitor:stats", stats);
      },
      activeServerPid,
      // Fenêtre cachée dans la zone de notification ou réduite : personne ne
      // regarde les stats, on saute le tick.
      () => {
        const win = BrowserWindow.fromWebContents(sender);
        return !!win && win.isVisible() && !win.isMinimized();
      },
    );
  });
  // Graphe de la RAM : lu en arrière-plan par `ramSampler.ts`.
  ipcMain.handle("monitor:ramHistory", (_, serverId: string) => {
    const manager = ctx.serverManagers.getOrCreate(serverId);
    return getRamHistory(
      serverId,
      manager.getLastStartedAt(),
      manager.getPid() !== null,
    );
  });
  ipcMain.handle("monitor:stopPolling", () => ctx.systemMonitor.stopPolling());
}
