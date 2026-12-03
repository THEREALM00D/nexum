import { existsSync, readdirSync, readFileSync } from "fs";
import { join } from "path";
import type {
  ArkLaunchConfig,
  ArkServerApiInfo,
  ArkServerApiPlugin,
} from "../../../shared/types";
import {
  findServerApiLog,
  readServerApiLog,
  type ServerApiLog,
} from "./serverApiLog";

// ServerAPI (vérifié sur le serveur de test, API 2.02) : le chargeur est à
// côté du serveur, ses logs et ses plugins dans le même dossier.
const WIN64 = join("ShooterGame", "Binaries", "Win64");
export const SERVER_API_LOADER = join(WIN64, "AsaApiLoader.exe");
const PLUGINS_DIR = join(WIN64, "ArkApi", "Plugins");

export function serverApiInstalled(serverPath: string): boolean {
  return existsSync(join(serverPath, SERVER_API_LOADER));
}

/**
 * Exe à lancer à la place de `ArkAscendedServer.exe` : le chargeur, s'il
 * est installé et que l'interrupteur des Essentiels est actif. Il passe sa
 * ligne de commande telle quelle au serveur (vérifié).
 */
export function serverApiLauncher(
  serverPath: string,
  launch: ArkLaunchConfig,
): string | null {
  return launch.useServerApi && serverApiInstalled(serverPath)
    ? SERVER_API_LOADER
    : null;
}

/** Dossiers de `ArkApi/Plugins`. */
function pluginFolders(serverPath: string): string[] {
  try {
    return readdirSync(join(serverPath, PLUGINS_DIR), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  } catch {
    return [];
  }
}

/** `PluginInfo.json` (absent pour certains plugins : nom du dossier). */
function pluginInfo(
  serverPath: string,
  folder: string,
): { name: string; version: string | null } {
  try {
    const info = JSON.parse(
      readFileSync(join(serverPath, PLUGINS_DIR, folder, "PluginInfo.json"), {
        encoding: "utf8",
      }).replace(/^\uFEFF/, ""),
    ) as { FullName?: unknown; Version?: unknown };
    return {
      name:
        typeof info.FullName === "string" && info.FullName.trim()
          ? info.FullName.trim()
          : folder,
      version:
        typeof info.Version === "number" || typeof info.Version === "string"
          ? String(info.Version)
          : null,
    };
  } catch {
    return { name: folder, version: null };
  }
}

function pluginState(
  folder: string,
  name: string,
  log: ServerApiLog | null,
): Pick<ArkServerApiPlugin, "state" | "errorCode"> {
  const failedKey = folder.toLowerCase();
  if (log?.failed.has(failedKey))
    return { state: "failed", errorCode: log.failed.get(failedKey) ?? null };
  if (log?.loaded.has(name.toLowerCase()) || log?.loaded.has(failedKey))
    return { state: "loaded", errorCode: null };
  // Log pas terminé : serveur en train de démarrer, ou arrêté pendant le
  // chargement des plugins.
  if (log && !log.done) return { state: "pending", errorCode: null };
  return { state: "unknown", errorCode: null };
}

/** ServerAPI d'un serveur (null s'il n'est pas installé). */
export function readServerApi(serverPath: string): ArkServerApiInfo | null {
  if (!serverPath || !serverApiInstalled(serverPath)) return null;
  const latest = findServerApiLog(serverPath);
  const log = latest ? readServerApiLog(latest.path) : null;
  const plugins = pluginFolders(serverPath).map((folder) => {
    const info = pluginInfo(serverPath, folder);
    return { folder, ...info, ...pluginState(folder, info.name, log) };
  });
  return {
    apiVersion: log?.apiVersion ?? null,
    lastRunAt: latest?.createdAt ?? null,
    plugins,
  };
}

/** Plugins d'un bilan de démarrage. */
export function summarizeServerApi(
  serverPath: string,
  log: ServerApiLog,
): { loaded: number; failed: string[] } {
  const plugins = pluginFolders(serverPath).map((folder) => {
    const { name } = pluginInfo(serverPath, folder);
    return { name, ...pluginState(folder, name, log) };
  });
  return {
    loaded: plugins.filter((plugin) => plugin.state === "loaded").length,
    failed: plugins
      .filter((plugin) => plugin.state === "failed")
      .map((plugin) =>
        plugin.errorCode === null
          ? plugin.name
          : `${plugin.name} (${plugin.errorCode})`,
      ),
  };
}
