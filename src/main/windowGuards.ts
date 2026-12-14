import { shell, type BrowserWindow } from "electron";
import { httpsUrl } from "./utils/httpsUrl";

// Une page chargée dans la fenêtre garde le preload, donc `window.api` et
// tout l'IPC : la fenêtre ne doit jamais quitter l'app.

/** Même page que l'app : même origine en dev, même `index.html` en build. */
function isAppUrl(target: string, appUrl: string): boolean {
  try {
    const page = new URL(target);
    const app = new URL(appUrl);
    if (page.protocol !== app.protocol) return false;
    if (app.protocol === "file:")
      return (
        page.host === app.host &&
        page.pathname.toLowerCase() === app.pathname.toLowerCase()
      );
    return page.origin === app.origin;
  } catch {
    return false;
  }
}

/**
 * `appUrl` : l'adresse chargée dans la fenêtre (serveur Vite en dev, `file:`
 * de `index.html` en build). Toute autre navigation est refusée, dont celle
 * qu'Electron lance quand on dépose un fichier sur la fenêtre. Un lien qui
 * ouvrirait une fenêtre part dans le navigateur, en `https:` seulement : un
 * autre schéma (`file:`, `search-ms:`…) peut lancer un programme.
 */
export function guardWindow(mainWindow: BrowserWindow, appUrl: string): void {
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (isAppUrl(url, appUrl)) return;
    event.preventDefault();
    console.warn("[window] navigation refusée :", url);
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    const external = httpsUrl(url);
    if (external) void shell.openExternal(external);
    else console.warn("[window] lien refusé :", url);
    return { action: "deny" };
  });
}
