import { ipcMain } from "electron/main";
import type { IpcContext } from "../context";
import type { GameType, VerifyFilesResult } from "../../../shared/types";
import { isSteamLibraryInstall, STEAM_APP_IDS } from "../../steamcmd/SteamCMD";
import { isVerifyingFiles, verifyGame } from "../../steamcmd/verifyFiles";
import { backupBeforeUpdate } from "../../backup/serverBackup";
import { appError } from "../../utils/appError";
import { installInUseError } from "../../servers/sharedInstall";

/**
 * Sauvegarde le monde du serveur actif avant de lancer SteamCMD (rien pour
 * une première installation). Renvoie l'erreur à afficher si la sauvegarde
 * échoue : la mise à jour n'est alors pas lancée.
 */
async function backupActiveServer(
  ctx: IpcContext,
  onProgress: (line: string) => void,
): Promise<string | null> {
  const server = ctx.getActiveServer();
  if (!server) return null;
  try {
    await backupBeforeUpdate(ctx, server.id, onProgress);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

export function registerSteamHandlers(ctx: IpcContext): void {
  ipcMain.handle("steamcmd:isInstalled", () => ctx.steamcmd.isInstalled());

  ipcMain.handle("steamcmd:install", async (event) => {
    return ctx.steamcmd.install((progress) => {
      event.sender.send("steamcmd:progress", progress);
    });
  });

  // Un seul canal pour tous les jeux (avant : un par jeu, et un renderer qui
  // retombait sans bruit sur Palworld pour un jeu oublié).
  ipcMain.handle(
    "steamcmd:installGame",
    async (event, gameType: GameType, installPath: string) => {
      if (!(gameType in STEAM_APP_IDS)) {
        return {
          success: false,
          error: appError("UNKNOWN_GAME", { game: String(gameType) }),
        };
      }
      ctx.setActiveServerPath(installPath);
      const inUse = installInUseError(
        ctx,
        installPath,
        ctx.getActiveServer()?.id,
      );
      if (inUse) return { success: false, error: inUse };
      const onProgress = (line: string) =>
        event.sender.send("steamcmd:progress", line);
      // Dossier qui contient déjà le serveur : c'est une mise à jour.
      const backupError = await backupActiveServer(ctx, onProgress);
      if (backupError) return { success: false, error: backupError };
      return ctx.steamcmd.installGame(gameType, installPath, onProgress);
    },
  );

  // Mise à jour du serveur actif.
  ipcMain.handle("steamcmd:updateGame", async (event) => {
    const gameType = ctx.getActiveServer()?.gameType ?? "palworld";
    const installPath = ctx.getActiveServerPath();
    if (!installPath) {
      return { success: false, error: appError("NO_SERVER_PATH") };
    }
    // Autre serveur lancé depuis la même installation (ARK, une carte par
    // `Saved_<nom>`) : SteamCMD écrirait sur ses fichiers ouverts.
    const inUse = installInUseError(
      ctx,
      installPath,
      ctx.getActiveServer()?.id,
    );
    if (inUse) return { success: false, error: inUse };
    const onProgress = (line: string) =>
      event.sender.send("steamcmd:progress", line);
    const backupError = await backupActiveServer(ctx, onProgress);
    if (backupError) return { success: false, error: backupError };
    return ctx.steamcmd.installGame(gameType, installPath, onProgress);
  });

  // « Vérifier les fichiers » : serverId explicite, serveur arrêté. Pas de
  // sauvegarde du monde : la version ne change pas (verifyFiles.ts).
  ipcMain.handle(
    "steamcmd:verifyFiles",
    async (event, serverId: string): Promise<VerifyFilesResult> => {
      const server = ctx.servers.list().find((item) => item.id === serverId);
      const installPath = ctx.getServerPath(serverId);
      if (!server || !installPath)
        return { success: false, error: appError("NO_SERVER_PATH") };
      const status = ctx.serverManagers.getOrCreate(serverId).getStatus();
      if (status !== "stopped" && status !== "crashed")
        return {
          success: false,
          error: appError("STEAMCMD_VERIFY_SERVER_RUNNING"),
        };
      const inUse = installInUseError(ctx, installPath, serverId);
      if (inUse) return { success: false, error: inUse };
      return verifyGame(
        ctx.steamcmd,
        serverId,
        server.gameType,
        installPath,
        (message) => event.sender.send("steamcmd:progress", message),
      );
    },
  );

  // Bibliothèque Steam : le bouton Vérifier les fichiers est caché.
  ipcMain.handle("steamcmd:installInfo", (_, serverId: string) => {
    const installPath = ctx.getServerPath(serverId);
    return {
      steamLibrary: !!installPath && isSteamLibraryInstall(installPath),
      // Page remontée pendant une vérification : elle retrouve l'état.
      verifying: isVerifyingFiles(serverId),
    };
  });

  ipcMain.handle("steamcmd:checkForUpdate", async () => {
    const installPath = ctx.getActiveServerPath();
    const gameType = ctx.getActiveServer()?.gameType ?? "palworld";
    return ctx.steamcmd.checkForUpdate(installPath, STEAM_APP_IDS[gameType]);
  });
}
