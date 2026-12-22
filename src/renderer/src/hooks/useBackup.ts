import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { BackupEntry, BackupConfig } from "@shared/types";
import { useServer } from "../context/ServerContext";
import { useNotification } from "../context/NotificationContext";
import { appErrorMessage, errorMessage } from "../utils/appErrorMessage";

export function useBackup() {
  const { t } = useTranslation();
  const { state } = useServer();
  const { notify } = useNotification();

  const [backups, setBackups] = useState<BackupEntry[]>([]);
  const [config, setConfig] = useState<BackupConfig>({
    backupDir: "",
    backupKeep: 10,
    backupIntervalMinutes: 0,
    backupBeforeUpdate: true,
  });
  // Premier chargement seulement (les rafraîchissements gardent l'affichage)
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [restoring, setRestoring] = useState<string | null>(null);
  // Sauvegarde du dialogue du verrou (null = fermé)
  const [lockTarget, setLockTarget] = useState<BackupEntry | null>(null);

  const refresh = async () => {
    try {
      const [list, cfg] = await Promise.all([
        window.api.backup.list(),
        window.api.backup.getConfig(),
      ]);
      setBackups(list);
      setConfig(cfg);
    } catch {
      notify(t("backup.notify.cannotLoad"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleCreate = async () => {
    setCreating(true);
    try {
      const entry = await window.api.backup.create();
      notify(t("backup.notify.created", { name: entry.name }), "success");
      await refresh();
    } catch (e) {
      notify(
        appErrorMessage(
          t,
          (e as Error).message,
          t("backup.notify.createFailed"),
        ),
      );
    } finally {
      setCreating(false);
    }
  };

  // Confirmation : ce que la sauvegarde ne remettra pas en état (faite avant
  // qu'un dossier de données de mods ne soit sauvegardé avec le monde).
  const restoreQuestion = async (entry: BackupEntry): Promise<string> => {
    const question = t("backup.list.restoreConfirm", { name: entry.name });
    const { missing } = await window.api.backup.restoreInfo(entry.path);
    if (missing.length === 0) return question;
    const folders = missing
      .map(
        (folder) =>
          `• ${t(`backup.extraFolders.${folder.key}`)} (${folder.path})`,
      )
      .join("\n");
    return `${question}\n\n${t("backup.list.restoreMissing", { folders })}`;
  };

  const handleRestore = async (entry: BackupEntry) => {
    let question: string;
    try {
      question = await restoreQuestion(entry);
    } catch (error) {
      notify(errorMessage(t, error, t("backup.notify.restoreFailed")));
      return;
    }
    if (!window.confirm(question)) return;
    setRestoring(entry.path);
    try {
      await window.api.backup.restore(entry.path);
      notify(t("backup.notify.restored", { name: entry.name }), "success");
    } catch (error) {
      notify(errorMessage(t, error, t("backup.notify.restoreFailed")));
    } finally {
      setRestoring(null);
    }
  };

  const handleDelete = async (entry: BackupEntry) => {
    if (!window.confirm(t("backup.list.deleteConfirm", { name: entry.name })))
      return;
    try {
      await window.api.backup.delete(entry.path);
      notify(t("backup.notify.deleted"), "success");
      await refresh();
    } catch (error) {
      notify(errorMessage(t, error, t("backup.notify.deleteFailed")));
    }
  };

  const handleSetLock = async (
    entry: BackupEntry,
    locked: boolean,
    note: string,
  ) => {
    setLockTarget(null);
    try {
      await window.api.backup.setLock(entry.path, locked, note);
      notify(
        t(locked ? "backup.notify.locked" : "backup.notify.unlocked"),
        "success",
      );
    } catch (error) {
      notify(errorMessage(t, error, t("backup.notify.lockFailed")));
    }
    await refresh();
  };

  const handleSelectDir = async (folder: string) => {
    const next = { ...config, backupDir: folder };
    setConfig(next);
    try {
      await window.api.backup.setConfig(next);
      await refresh();
    } catch {
      notify(t("backup.notify.configFailed"));
    }
  };

  const handleConfigChange = async (patch: Partial<BackupConfig>) => {
    const next = { ...config, ...patch };
    setConfig(next);
    try {
      await window.api.backup.setConfig(next);
    } catch {
      notify(t("backup.notify.configFailed"));
    }
  };

  return {
    backups,
    config,
    loading,
    creating,
    restoring,
    serverPath: state.serverPath,
    status: state.status,
    refresh,
    handleCreate,
    handleRestore,
    handleDelete,
    lockTarget,
    setLockTarget,
    handleSetLock,
    handleSelectDir,
    handleConfigChange,
  };
}
