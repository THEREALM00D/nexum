// Cartes d'un serveur ARK, lues dans ses index .utoc (lecture seule).
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const NO_ENTRY = 0xffffffff;

/**
 * Chemins des fichiers d'un conteneur Unreal (.utoc). L'index des dossiers
 * commence par le point de montage (`../../../…`) : dossiers (nom, 1er enfant,
 * suivant, 1er fichier), fichiers (nom, suivant, données), puis les noms.
 * Conteneur sans index (global.utoc) : liste vide.
 */
function readContainerPaths(path) {
  const bytes = readFileSync(path);
  const mountStart = bytes.indexOf("../../../");
  if (mountStart < 0) return [];
  let offset = mountStart - 4;
  const readCount = () => {
    const count = bytes.readUInt32LE(offset);
    offset += 4;
    return count;
  };
  // FString : longueur avec le zéro final, négative = UTF-16.
  const readString = () => {
    const length = bytes.readInt32LE(offset);
    const size = length < 0 ? -length * 2 : length;
    const encoding = length < 0 ? "utf16le" : "latin1";
    const start = offset + 4;
    offset = start + size;
    return bytes.toString(encoding, start, offset).replace(/\0$/, "");
  };

  const mountPoint = readString();
  const directoryCount = readCount();
  const directories = offset;
  offset += directoryCount * 16;
  const fileCount = readCount();
  const files = offset;
  offset += fileCount * 12;
  const names = Array.from({ length: readCount() }, readString);

  const directoryField = (index, field) =>
    bytes.readUInt32LE(directories + index * 16 + field * 4);
  const fileField = (index, field) =>
    bytes.readUInt32LE(files + index * 12 + field * 4);

  const paths = [];
  const pending = [{ directory: 0, parent: mountPoint }];
  while (pending.length > 0) {
    const { directory, parent } = pending.pop();
    const name = directoryField(directory, 0);
    const folder = name === NO_ENTRY ? parent : `${parent}${names[name]}/`;
    for (
      let file = directoryField(directory, 3);
      file !== NO_ENTRY;
      file = fileField(file, 1)
    )
      paths.push(folder + names[fileField(file, 0)]);
    for (
      let child = directoryField(directory, 1);
      child !== NO_ENTRY;
      child = directoryField(child, 2)
    )
      pending.push({ directory: child, parent: folder });
  }
  return paths;
}

/**
 * Cartes jouables : `<Carte>_WP.umap` avec ses cellules de monde dans
 * `<Carte>_WP/_Generated_/`. ⚠️ Il faut les deux : les arènes de boss sont
 * aussi des `*_WP`, les petits lieux de Lost Colony ont aussi des cellules.
 */
export function readServerMaps(serverPath) {
  const paksPath = join(serverPath, "ShooterGame", "Content", "Paks");
  const maps = new Set();
  for (const file of readdirSync(paksPath)) {
    if (!file.endsWith(".utoc")) continue;
    const paths = readContainerPaths(join(paksPath, file));
    const withCells = new Set(
      paths.map((path) => path.match(/([^/]+)\/_Generated_\//)?.[1]),
    );
    for (const path of paths) {
      const map = path.match(/([^/]+_WP)\.umap$/)?.[1];
      if (map && withCells.has(map)) maps.add(map);
    }
  }
  // Toujours présente : sans elle, le format des index a changé.
  if (!maps.has("TheIsland_WP"))
    throw new Error(`TheIsland_WP introuvable dans les .utoc de ${paksPath}`);
  return [...maps].sort();
}
