import { app, BrowserWindow, screen, session } from "electron/main";
import { join } from "path";
import { pathToFileURL } from "url";
import { guardWindow } from "./windowGuards";
import { registerIpcHandlers } from "./ipc/handlers";
import { resolveUserDataDir } from "./startup/userDataMigration";
import { checkForUpdateOnStartup } from "./update/AutoUpdater";
import { launchedAtLogin } from "./startup/launchAtLogin";
import { appIconPath } from "./utils/appIcon";
import { isQaBuild, QA_APP_USER_MODEL_ID } from "./startup/qaBuild";
import { installedAppCanStart, qaBuildCanStart } from "./startup/qaData";
import type { IpcContext } from "./ipc/context";
import {
  attachCloseToTray,
  closeToTrayEnabled,
  setupTray,
  showWindow,
} from "./tray/windowLifecycle";
import { COLOR } from "../shared/design/tokens";

// Dossier de données (et migration de `%APPDATA%\server-forge`) : avant
// `ready`, avant tout accès à userData et avant le verrou d'instance.
resolveUserDataDir();

// Une seule instance : avec l'icône de la zone de notification, rouvrir le
// raccourci doit ramener la fenêtre existante, pas lancer un 2e Nexum qui
// piloterait les mêmes serveurs. Pas en dev : NEXUM_USER_DATA_DIR peut
// désigner le dossier de l'app installée, qui bloquerait `yarn dev`. Build
// QA et app installée ne tournent jamais ensemble (`startup/qaData.ts`) : la
// QA refuse si l'app installée tourne (puis copie ses données), l'app
// installée refuse si une QA tourne.
const gotLock =
  (!app.isPackaged || app.requestSingleInstanceLock()) &&
  (isQaBuild ? qaBuildCanStart() : !app.isPackaged || installedAppCanStart());
if (!gotLock) app.quit();

let mainWindow: BrowserWindow | null = null;
let ipcCtx: IpcContext | null = null;
app.on("second-instance", () => showWindow(mainWindow));

function createWindow(): void {
  // Taille de départ bornée à la zone utile de l'écran : sur un portable
  // 1366×768 (~728 px sous la barre des tâches), 800 px de haut faisaient
  // passer le bas de la fenêtre sous la barre des tâches.
  const { workAreaSize } = screen.getPrimaryDisplay();
  mainWindow = new BrowserWindow({
    width: Math.min(1280, workAreaSize.width),
    height: Math.min(800, workAreaSize.height),
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    frame: false,
    titleBarStyle: "hidden",
    backgroundColor: COLOR.ink, // fond avant le premier rendu du renderer
    // Explicite : sans elle, Windows affichait l'atome d'Electron dans la
    // barre des tâches et Alt+Tab, alors que l'exe porte bien le logo Nexum.
    icon: appIconPath(),
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      sandbox: false, // requis par electron-vite (preload bundlé en CJS)
      contextIsolation: true,
    },
  });

  const win = mainWindow;
  attachCloseToTray(win, () => ipcCtx);

  // Barre de titre : Agrandir / Restaurer suit aussi le double-clic et le snap
  const sendMaximized = () =>
    win.webContents.send("window:maximizedChanged", win.isMaximized());
  win.on("maximize", sendMaximized);
  win.on("unmaximize", sendMaximized);

  win.on("ready-to-show", () => {
    // Lancé à la connexion Windows : rester dans la zone de notification, ou
    // réduit dans la barre des tâches si l'icône est désactivée.
    if (launchedAtLogin()) {
      if (!closeToTrayEnabled(ipcCtx)) {
        win.showInactive();
        win.minimize();
      }
    } else {
      win.show();
    }
    if (!app.isPackaged) win.webContents.openDevTools({ mode: "detach" });
    checkForUpdateOnStartup();
  });

  const devUrl = app.isPackaged
    ? undefined
    : process.env["ELECTRON_RENDERER_URL"];
  const indexFile = join(__dirname, "../renderer/index.html");
  guardWindow(win, devUrl ?? pathToFileURL(indexFile).href);

  if (devUrl) {
    win.loadURL(devUrl);
  } else {
    win.loadFile(indexFile);
  }
}

app.whenReady().then(async () => {
  if (!gotLock) return;
  if (process.platform === "win32") {
    // Doit correspondre à `appId` (electron-builder.yml) : regroupement barre
    // des tâches + notifications Windows. ⚠️ Identifiant distinct en dev :
    // sinon electron.exe (icône = atome d'Electron) partage l'identité de
    // l'app installée et Windows finit par afficher l'atome pour celle-ci.
    // Build QA : `-c.appId` du workflow QA.
    app.setAppUserModelId(
      isQaBuild
        ? QA_APP_USER_MODEL_ID
        : app.isPackaged
          ? "com.serverforge.app"
          : "com.serverforge.app.dev",
    );
  }

  // CSP en production uniquement (dev : Vite HMR utilise eval)
  // img-src : icônes de mods des registres Valheim (voir registries.ts). En
  // wildcard de sous-domaine car les CDN changent sans prévenir : Thunderstore
  // est passé de gcdn. à ccdn.thunderstore.io (les anciennes URL persistées
  // dans mods.json restent en gcdn.), Hexium sert depuis cdn.hexium.gg.
  // Logos des mods ARK : 83374.media.forgecdn.net (CurseForge). Images des
  // mods Arma Reforger : ar-gcp-cdn.bistudio.com (Workshop de Bohemia).
  if (app.isPackaged) {
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      callback({
        responseHeaders: {
          ...details.responseHeaders,
          "Content-Security-Policy": [
            "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.thunderstore.io https://*.hexium.gg https://*.forgecdn.net https://ar-gcp-cdn.bistudio.com; font-src 'self' data:",
          ],
        },
      });
    });
  }

  ipcCtx = await registerIpcHandlers();
  createWindow();
  setupTray(ipcCtx, () => mainWindow);

  app.on("activate", function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
