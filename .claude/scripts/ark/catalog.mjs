// Ce que Nexum connaît d'ARK, lu dans le code source (pas d'import : les
// fichiers sont en TypeScript). Sert à check-ark-settings.mjs et à
// ark-update-report.mjs.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE = join(dirname(fileURLToPath(import.meta.url)), "../../../src");
const CATALOG_ROW =
  /\[\s*"([A-Za-z_]\w*)",\s*"(?:bool|int|float|string|flag|enum)"/g;

/** Réglages du catalogue absents de l'exe alors qu'ils existent : leur nom
 *  n'est que dans les .pak (voir src/main/games/ark/CLAUDE.md). */
export const PAK_ONLY_KEYS = [
  "MaxTrainCars",
  "UseAstraeosTraversalBuff",
  "WorldBossKingKaijuSpawnTime",
];

const readSource = (path) => readFileSync(join(SOURCE, path), "utf8");

// Une liste vide = le code a changé de forme : s'arrêter, sinon tout
// passerait pour nouveau (ou rien pour manquant).
function requireEntries(entries, label) {
  if (entries.length === 0) throw new Error(`Liste vide : ${label}`);
  return entries;
}

/** Réglages du catalogue (src/shared/arkSettings). */
export function readCatalogKeys() {
  const keys = new Map();
  for (const file of ["gus.ts", "game.ts", "cli.ts"]) {
    const rows = [
      ...readSource(`shared/arkSettings/${file}`).matchAll(CATALOG_ROW),
    ];
    for (const [, key] of requireEntries(rows, file))
      keys.set(key.toLowerCase(), key);
  }
  return [...keys.values()];
}

/** Clés connues ailleurs que dans le catalogue (onglet Essentiels, listes). */
export function readOtherKnownKeys() {
  const source = readSource("main/games/ark/config/listKeys.ts");
  const keys = [...source.matchAll(/"([A-Za-z_]\w*)"/g)].map(([, key]) => key);
  return requireEntries(keys, "listKeys.ts");
}

/** Cartes proposées dans l'onglet Essentiels (`MAPS`). */
export function readKnownMaps() {
  const source = readSource(
    "renderer/src/games/ark/pages/Config/essentials/sections.ts",
  );
  const list = source.match(/const MAPS = \[([^\]]*)\]/)?.[1] ?? "";
  const maps = [...list.matchAll(/"(\w+)"/g)].map(([, map]) => map);
  return requireEntries(maps, "MAPS (sections.ts)");
}
