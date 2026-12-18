import { join } from "path";
import { readdir, readFile, rm } from "fs/promises";
import type { ArmaReforgerDownloadedMod } from "../../../../shared/types";
import { folderSize } from "../../../utils/folderSize";
import { PROFILE_DIR } from "../serverConfig";

// Mods téléchargés par le serveur : `<profil>\addons\<Nom>_<ID>\` avec un
// `ServerData.json` (id, nom, version ; ⚠️ BOM UTF-8, et `dependencies`
// toujours vide, même pour un mod qui en a : elles sont dans le `.gproj` du
// même dossier). Une version épinglée remplace le dossier en place
// (« Updating X from 0.6.18 to 0.6.10 », vérifié) : jamais d'ancienne
// version à côté. Le dossier contient aussi `saves\`, qui n'est pas un mod.
const MOD_FOLDER = /_([0-9A-F]{16})$/i;

export const addonsDir = (serverPath: string) =>
  join(serverPath, PROFILE_DIR, "addons");

export interface DownloadedFolder {
  folder: string;
  name: string;
  version: string;
  /** ID des dépendances directes, null si illisibles. */
  dependencies: string[] | null;
}

/**
 * Dépendances directes d'un mod téléchargé, bloc `Dependencies { "ID" … }` de
 * son `.gproj` (nom libre : `addon.gproj`, `<Nom>.gproj`). L'ID du jeu
 * lui-même y est aussi, sans effet ici.
 */
async function readDependencies(folder: string): Promise<string[] | null> {
  try {
    const project = (await readdir(folder)).find((name) =>
      name.toLowerCase().endsWith(".gproj"),
    );
    if (!project) return null;
    const text = await readFile(join(folder, project), "utf8");
    const block = text.match(/\bDependencies\s*\{([^}]*)\}/)?.[1] ?? "";
    return [...block.matchAll(/"([0-9A-F]{16})"/gi)].map((match) =>
      match[1].toUpperCase(),
    );
  } catch {
    return null;
  }
}

/** Mods présents, par ID. Vide si le dossier n'existe pas encore. */
export async function readDownloadedMods(
  serverPath: string,
): Promise<Map<string, DownloadedFolder>> {
  const downloaded = new Map<string, DownloadedFolder>();
  let entries;
  try {
    entries = await readdir(addonsDir(serverPath), { withFileTypes: true });
  } catch {
    return downloaded;
  }
  for (const entry of entries) {
    const match = entry.isDirectory() ? entry.name.match(MOD_FOLDER) : null;
    if (!match) continue;
    const id = match[1].toUpperCase();
    let name = "";
    let version = "";
    try {
      const text = await readFile(
        join(addonsDir(serverPath), entry.name, "ServerData.json"),
        "utf8",
      );
      const data = JSON.parse(text.replace(/^﻿/, ""));
      name = typeof data.name === "string" ? data.name : "";
      version =
        typeof data.revision?.version === "string" ? data.revision.version : "";
    } catch {
      // Téléchargement interrompu : le dossier compte quand même (nettoyage).
    }
    const dependencies = await readDependencies(
      join(addonsDir(serverPath), entry.name),
    );
    downloaded.set(id, { folder: entry.name, name, version, dependencies });
  }
  return downloaded;
}

/** Les mods donnés, avec leur taille (lecture asynchrone). */
export async function withSizes(
  serverPath: string,
  mods: [string, DownloadedFolder][],
): Promise<ArmaReforgerDownloadedMod[]> {
  const result: ArmaReforgerDownloadedMod[] = [];
  for (const [id, downloaded] of mods) {
    result.push({
      id,
      name: downloaded.name,
      version: downloaded.version,
      size: await folderSize(join(addonsDir(serverPath), downloaded.folder)),
    });
  }
  return result;
}

/** Supprime ces dossiers de mods (noms venant de `readDownloadedMods`). */
export async function removeModFolders(
  serverPath: string,
  folders: string[],
): Promise<void> {
  for (const folder of folders) {
    await rm(join(addonsDir(serverPath), folder), {
      recursive: true,
      force: true,
    });
  }
}
