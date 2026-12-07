import { ipcMain } from "electron/main";
import { existsSync } from "fs";
import { basename, dirname, join, resolve } from "path";
import type { IpcContext } from "../context";
import type { BackupConfig } from "../../../shared/types";
import { getGameSavePath } from "../../games/registry";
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

  ipcMain.handle("backup:restore", async (_, backupPath: string) => {
    const serverPath = ctx.getActiveServerPath();
    if (!serverPath) throw new AppError("NO_SERVER_PATH");
    if (ctx.serverManagers.getActive()?.getStatus() === "running") {
      throw new AppError("STOP_BEFORE_RESTORE");
    }
    const server = ctx.getActiveServer();
    const saveDir = server
      ? getGameSavePath(server.gameType, serverPath, ctx.getServerConfig())
      : undefined;
    await ctx.backup.restore(serverPath, backupPath, saveDir);
  });

  ipcMain.handle("backup:delete", (_, backupPath: string) => {
    ctx.backup.delete(backupPath);
  });

  // Seulement une sauvegarde du dossier du serveur actif (celles de la liste).
  ipcMain.handle(
    "backup:setLock",
    (_, backupPath: string, locked: boolean, note: string) => {
      const backupDir = ctx.getBackupDir();
      const name = basename(backupPath);
      if (
        resolve(dirname(backupPath)).toLowerCase() !==
          resolve(backupDir).toLowerCase() ||
        !existsSync(join(backupDir, name))
      ) {
        throw new AppError("BACKUP_FILE_NOT_FOUND", { path: backupPath });
      }
      setBackupLock(backupDir, name, locked, String(note ?? ""));
    },
  );
}
