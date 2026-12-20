import { ipcMain } from "electron/main";
import { existsSync } from "fs";
import { basename, dirname, join, resolve } from "path";
import type { IpcContext } from "../context";
import type { BackupConfig, BackupRestoreInfo } from "../../../shared/types";
import { getGameExtraSaveFolders, getGameSavePath } from "../../games/saveData";
import { restoredExtraFolders } from "../../backup/restoreBackup";
import { folderInUse } from "../../servers/sharedFolder";
import { backupBeforeUpdate, backupServer } from "../../backup/serverBackup";
import { AppError } from "../../utils/appError";
import { isDefaultBackupDir } from "../../backup/defaultBackupDir";
import { setBackupLock } from "../../backup/backupLocks";

export function registerBackupHandlers(ctx: IpcContext): void {
  ipcMain.handle("backup:getConfig", (): BackupConfig => {
    const cfg = ctx.getServerConfig().backup;
    return { ...cfg, backupDir: ctx.getBackupDir() };
  });

  ipcMain.handle("backup:setConfig", (_, config: BackupConfig) => {
    // Relu à chaque tick par le planificateur des sauvegardes : rien à réarmer. getConfig
    // renvoie le dossier effectif : le défaut n'est jamais enregistré.
    const serverId = ctx.getActiveServer()?.id;
    const userDataPath = ctx.app.getPath("userData");
    const backupDir =
      serverId && isDefaultBackupDir(config.backupDir, userDataPath, serverId)
        ? ""
        : config.backupDir;
    ctx.updateServerConfig(serverId, { backup: { ...config, backupDir } });
  });

  ipcMain.handle("backup:list", () => ctx.backup.list(ctx.getBackupDir()));

  ipcMain.handle("backup:create", () => {
    const server = ctx.getActiveServer();
    if (!server) throw new AppError("NO_SERVER_PATH");
    return backupServer(ctx, server.id);
  });

  // Avant une mise à jour des mods (le renderer sait seul si une
  // installation est une mise à jour). null = rien à sauvegarder.
  ipcMain.handle("backup:beforeUpdate", (_, serverId?: string) => {
    const id = serverId ?? ctx.getActiveServer()?.id;
    if (!id) return null;
    const mgr = ctx.serverManagers.getOrCreate(id);
    return backupBeforeUpdate(ctx, id, (line) => mgr.log(line));
  });

  // Sauvegarde de la liste du serveur actif : le chemin vient du renderer.
  const activeBackup = (backupPath: string) => {
    const server = ctx.getActiveServer();
    const serverPath = ctx.getActiveServerPath();
    if (!server || !serverPath) throw new AppError("NO_SERVER_PATH");
    const backupDir = ctx.getBackupDir();
    const name = basename(backupPath);
    if (
      resolve(dirname(backupPath)).toLowerCase() !==
        resolve(backupDir).toLowerCase() ||
      !existsSync(join(backupDir, name))
    ) {
      throw new AppError("BACKUP_FILE_NOT_FOUND", { path: backupPath });
    }
    const config = ctx.getServerConfig(server.id);
    return {
      server,
      backupDir,
      name,
      world: getGameSavePath(server.gameType, serverPath, config),
      extraFolders: getGameExtraSaveFolders(
        server.gameType,
        serverPath,
        config,
      ),
    };
  };

  ipcMain.handle(
    "backup:restoreInfo",
    (_, backupPath: string): BackupRestoreInfo => {
      const { extraFolders } = activeBackup(backupPath);
      const restored = restoredExtraFolders(backupPath, extraFolders) ?? [];
      return {
        missing: extraFolders
          .filter(
            (folder) => !restored.includes(folder) && existsSync(folder.path),
          )
          .map(({ key, path }) => ({ key, path })),
      };
    },
  );

  ipcMain.handle("backup:restore", async (_, backupPath: string) => {
    const { server, world, extraFolders } = activeBackup(backupPath);
    const status = ctx.serverManagers.getOrCreate(server.id).getStatus();
    if (status !== "stopped" && status !== "crashed") {
      throw new AppError("STOP_BEFORE_RESTORE");
    }
    // Les dossiers supplémentaires sont dans le dossier du serveur : un autre
    // serveur installé au même endroit les a ouverts. Un dossier absent du
    // disque (jeu sans ce mod) n'est ouvert par personne.
    const restored = restoredExtraFolders(backupPath, extraFolders) ?? [];
    if (
      restored.some((folder) => existsSync(folder.path)) &&
      folderInUse(ctx, server.id)
    ) {
      throw new AppError("RESTORE_FOLDER_IN_USE");
    }
    await ctx.backup.restore(backupPath, world, extraFolders);
  });

  ipcMain.handle("backup:delete", (_, backupPath: string) => {
    ctx.backup.delete(backupPath);
  });

  // Seulement une sauvegarde du dossier du serveur actif (celles de la liste).
  ipcMain.handle(
    "backup:setLock",
    (_, backupPath: string, locked: boolean, note: string) => {
      const { backupDir, name } = activeBackup(backupPath);
      setBackupLock(backupDir, name, locked, String(note ?? ""));
    },
  );
}
