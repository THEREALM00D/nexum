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
import { shell } from "electron";
import { cpus } from "os";
import { existsSync } from "fs";
import { mkdir } from "fs/promises";
import { AppError } from "../../utils/appError";
import type { IpcContext } from "../context";
import type {
  CloseToTrayState,
  SelectFolderOptions,
} from "../../../shared/types";
import { relativeToBase, startFolder } from "../../utils/folderDialog";
import {
  getLaunchAtLogin,
  setLaunchAtLogin,
} from "../../startup/launchAtLogin";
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

  // Shell
  ipcMain.handle("shell:openPath", (_, path: string) => shell.openPath(path));
  // Dossier que le jeu ne crée qu'au premier démarrage (config, monde) :
  // créé vide puis ouvert, sinon le bouton ne faisait rien. `serverRoot` :
  // dossier du serveur, qui doit exister (on ne recrée pas celui d'un
  // serveur supprimé) ; absent pour un chemin absolu choisi hors du serveur.
  ipcMain.handle(
    "shell:openFolder",
    async (_, path: string, serverRoot?: string) => {
      if (serverRoot && !existsSync(serverRoot))
        throw new AppError("SERVER_FOLDER_NOT_FOUND", { path: serverRoot });
      try {
        await mkdir(path, { recursive: true });
      } catch (error) {
        // Code système (EPERM…) : le message de Node est en anglais et
        // répète le chemin
        const reason = (error as NodeJS.ErrnoException).code ?? String(error);
        throw new AppError("FOLDER_OPEN_FAILED", { path, reason });
      }
      // `openPath` ne lève pas : il renvoie le message d'erreur (vide si ouvert)
      const failure = await shell.openPath(path);
      if (failure)
        throw new AppError("FOLDER_OPEN_FAILED", { path, reason: failure });
    },
  );
  ipcMain.handle("shell:showItemInFolder", (_, path: string) =>
    shell.showItemInFolder(path),
  );
  ipcMain.handle("shell:openExternal", (_, url: string) =>
    shell.openExternal(url),
  );

  // App
  ipcMain.handle("app:getVersion", () => ctx.app.getVersion());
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
  ipcMain.handle("monitor:stopPolling", () => ctx.systemMonitor.stopPolling());
}
