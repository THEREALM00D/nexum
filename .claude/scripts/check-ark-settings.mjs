#!/usr/bin/env node
// Vérifie les réglages (src/shared/arkSettings) et les cartes ARK de Nexum
// contre une install du serveur, après une mise à jour d'ASA :
//   node .claude/scripts/check-ark-settings.mjs <dossier du serveur ARK>
// 1. clés du catalogue absentes de ArkAscendedServer.exe : réglage retiré ou
//    renommé (à vérifier : quelques noms ne sont que dans les .pak, voir
//    src/main/games/ark/CLAUDE.md) ;
// 2. clés écrites par le serveur dans GameUserSettings.ini [ServerSettings]
//    et Game.ini que le catalogue ne connaît pas : réglage ajouté ;
// 3. cartes du serveur que Nexum ne propose pas.
// Version automatique, à chaque mise à jour : ark-update-report.mjs.
// Lecture seule : ne modifie rien.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import {
  readCatalogKeys,
  readKnownMaps,
  readOtherKnownKeys,
} from "./ark/catalog.mjs";
import { exePathOf, findMissingKeys } from "./ark/exe.mjs";
import { readServerMaps } from "./ark/maps.mjs";

const serverPath = process.argv[2];
if (!serverPath) {
  console.error(
    "Usage : node .claude/scripts/check-ark-settings.mjs <dossier du serveur ARK>",
  );
  process.exit(1);
}

const catalogKeys = readCatalogKeys();
console.log(`Catalogue : ${catalogKeys.length} réglages.`);

const exePath = exePathOf(serverPath);
if (existsSync(exePath)) {
  const missing = findMissingKeys(serverPath, catalogKeys);
  console.log(
    `\nAbsentes de l'exe (retirées ou renommées ?) : ${missing.join(", ") || "aucune"}`,
  );
} else {
  console.log(`\nExe introuvable : ${exePath}`);
}

const configDir = join(
  serverPath,
  "ShooterGame",
  "Saved",
  "Config",
  "WindowsServer",
);
const known = new Set(
  [...catalogKeys, ...readOtherKnownKeys()].map((key) => key.toLowerCase()),
);
for (const [file, section] of [
  ["GameUserSettings.ini", "serversettings"],
  ["Game.ini", "/script/shootergame.shootergamemode"],
]) {
  const path = join(configDir, file);
  if (!existsSync(path)) continue;
  let current = "";
  // Un INI réenregistré par un éditeur Windows peut être en UTF-16 (BOM FF FE).
  const bytes = readFileSync(path);
  const text =
    bytes[0] === 0xff && bytes[1] === 0xfe
      ? bytes.subarray(2).toString("utf16le")
      : bytes.toString("utf8").replace(/^\uFEFF/, "");
  const unknown = new Set();
  for (const line of text.split(/\r?\n/)) {
    const header = line.match(/^\s*\[([^\]]+)\]\s*$/);
    if (header) {
      current = header[1].trim().toLowerCase();
      continue;
    }
    const entry = line.match(/^\s*([A-Za-z_]\w*)(?:\[\d+\])?\s*=/);
    if (current === section && entry && !known.has(entry[1].toLowerCase())) {
      unknown.add(entry[1]);
    }
  }
  console.log(
    `\n${file} : clés inconnues du catalogue : ${[...unknown].join(", ") || "aucune"}`,
  );
}

// Une erreur ici (format des .utoc changé) ne doit pas cacher le reste.
try {
  const knownMaps = readKnownMaps();
  const unknownMaps = readServerMaps(serverPath).filter(
    (map) => !knownMaps.includes(map),
  );
  console.log(
    `\nCartes inconnues de Nexum : ${unknownMaps.join(", ") || "aucune"}`,
  );
} catch (error) {
  console.log(`\nCartes non vérifiées : ${error.message}`);
}
