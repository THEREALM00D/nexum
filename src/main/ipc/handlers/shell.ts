import { ipcMain, shell } from "electron";
import { existsSync, statSync } from "fs";
import { mkdir } from "fs/promises";
import { AppError, appError } from "../../utils/appError";
import { httpsUrl } from "../../utils/httpsUrl";

// Chemins et liens venus du renderer : ce qu'ils ouvrent est filtré ici
// (voir aussi `windowGuards.ts` pour les liens qui ouvriraient une fenêtre).

/** Code système si `path` n'est pas un dossier existant, sinon null. */
function notAFolder(path: string): string | null {
  try {
    return statSync(path).isDirectory() ? null : "ENOTDIR";
  } catch (error) {
    return (error as NodeJS.ErrnoException).code ?? "ENOENT";
  }
}

export function registerShellHandlers(): void {
  // Dossiers seulement : `openPath` lance un fichier avec son programme, un
  // `.exe` compris. Renvoie comme `openPath` une erreur (vide si ouvert),
  // ici codée.
  ipcMain.handle("shell:openPath", (_, path: string) => {
    const reason = notAFolder(path);
    if (reason) return appError("FOLDER_OPEN_FAILED", { path, reason });
    return shell.openPath(path);
  });
  // Dossier que le jeu ne crée qu'au premier démarrage (config, monde) :
  // créé vide puis ouvert, sinon le bouton ne faisait rien. `serverRoot` :
  // dossier du serveur, qui doit exister (on ne recrée pas celui d'un
  // serveur supprimé) ; absent pour un chemin absolu choisi hors du serveur.
  // Un fichier existant à ce chemin fait échouer `mkdir` : jamais lancé.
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
  // Montre le fichier dans l'Explorateur sans l'ouvrir : pas de filtre.
  ipcMain.handle("shell:showItemInFolder", (_, path: string) =>
    shell.showItemInFolder(path),
  );
  // `https:` seulement (voir `utils/httpsUrl.ts`) : refusé sans erreur, seul
  // un renderer détourné envoie autre chose.
  ipcMain.handle("shell:openExternal", async (_, url: string) => {
    const external = httpsUrl(url);
    if (external) await shell.openExternal(external);
    else console.warn("[shell] lien refusé :", url);
  });
}
