#!/usr/bin/env node
// Compare une version du serveur ARK avec Nexum et avec la version d'avant
// (workflow ark-update.yml, voir .github/CLAUDE.md) :
//   node .claude/scripts/ark-update-report.mjs --server <dossier>
//     --manifest <id> --output <dossier> [--previous <state.json>] [--repeat]
// Le dossier du serveur peut n'avoir que l'exe et les .utoc. Écrit dans
// --output : state.json (à repasser en --previous), new-names.txt (tous les
// nouveaux noms) et, seulement s'il y a du nouveau, report.md (publié, donc en
// anglais). --repeat : signale aussi les cartes et réglages déjà signalés.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import {
  PAK_ONLY_KEYS,
  readCatalogKeys,
  readKnownMaps,
  readOtherKnownKeys,
} from "./ark/catalog.mjs";
import {
  allBareNames,
  findMissingKeys,
  findNewNames,
  readExeIdentifiers,
} from "./ark/exe.mjs";
import { readServerMaps } from "./ark/maps.mjs";

const { values: options } = parseArgs({
  options: {
    server: { type: "string" },
    manifest: { type: "string" },
    output: { type: "string" },
    previous: { type: "string" },
    repeat: { type: "boolean", default: false },
  },
});
if (!options.server || !options.manifest || !options.output) {
  console.error(
    "Usage : node .claude/scripts/ark-update-report.mjs --server <dossier> --manifest <id> --output <dossier> [--previous <state.json>] [--repeat]",
  );
  process.exit(1);
}

const previous =
  options.previous && existsSync(options.previous)
    ? JSON.parse(readFileSync(options.previous, "utf8"))
    : null;

const catalogKeys = readCatalogKeys();
const knownMaps = readKnownMaps();
const unknownMaps = readServerMaps(options.server).filter(
  (map) => !knownMaps.includes(map),
);
const identifiers = readExeIdentifiers(options.server);
const names = allBareNames(identifiers);
const currentNames = new Set(names);
const previousNames = previous && new Set(previous.names);
// findMissingKeys ne voit pas disparaître un nom contenu dans un autre
// (MaxTamedDinos dans MaxTamedDinos_SoftTameLimit) : comparé aussi en entier
// avec la version d'avant.
const notFoundKeys = findMissingKeys(options.server, catalogKeys);
const missingKeys = catalogKeys.filter(
  (key) =>
    !PAK_ONLY_KEYS.includes(key) &&
    (notFoundKeys.includes(key) ||
      (previousNames?.has(key.toLowerCase()) &&
        !currentNames.has(key.toLowerCase()))),
);
// Signalé une seule fois : déjà dans l'état = déjà dans une issue.
const reported = options.repeat ? null : previous;
const newMaps = unknownMaps.filter(
  (map) => !reported?.unknownMaps.includes(map),
);
const newMissingKeys = missingKeys.filter(
  (key) => !reported?.missingKeys.includes(key),
);

const knownNames = new Set(
  [...catalogKeys, ...readOtherKnownKeys()].map((key) => key.toLowerCase()),
);
const compareNames = (sequences, minKnown) =>
  previousNames
    ? findNewNames(sequences, previousNames, knownNames, minKnown)
    : { near: [], others: [] };
const newText = compareNames(identifiers.text, 1);
// Noms C++ : un seul réglage voisin ne suffit pas, trop de code autour.
const newCode = compareNames(identifiers.code, 2);

// Une issue est limitée à 65 536 caractères ; la liste complète est dans
// new-names.txt.
const MAX_LISTED = 200;
const formatNames = (names) => {
  const listed = names.slice(0, MAX_LISTED).map((name) => `\`${name}\``);
  const hiddenCount = names.length - listed.length;
  return (
    listed.join(", ") + (hiddenCount > 0 ? ` and ${hiddenCount} more` : "")
  );
};
const section = (title, hint, names) =>
  names.length > 0 ? [`### ${title}`, hint, formatNames(names)] : [];
const collapsedSection = (title, names) =>
  names.length > 0
    ? [
        `<details><summary>${title} (${names.length})</summary>`,
        formatNames(names),
        "</details>",
      ]
    : [];

mkdirSync(options.output, { recursive: true });
const writeOutput = (file, content) =>
  writeFileSync(join(options.output, file), content);

writeOutput(
  "state.json",
  JSON.stringify({
    manifest: options.manifest,
    unknownMaps,
    missingKeys,
    names,
  }),
);
writeOutput(
  "new-names.txt",
  [newText.near, newText.others, newCode.near, newCode.others]
    .flat()
    .join("\n"),
);

// `others` seul (chaque mise à jour en ajoute) : du code interne, rien à
// traiter.
const toReview = [newMaps, newMissingKeys, newText.near, newCode.near];
if (toReview.some((found) => found.length > 0)) {
  const version = previous
    ? `Server manifest \`${options.manifest}\`, compared with \`${previous.manifest}\`.`
    : `Server manifest \`${options.manifest}\`. There is no previous version to compare with: new settings are reported from the next update on.`;
  const report = [
    version,
    ...section(
      "New maps",
      "Missing from `MAPS` (`src/renderer/src/games/ark/pages/Config/essentials/sections.ts`).",
      newMaps,
    ),
    ...section(
      "Settings no longer found",
      "In the catalog (`src/shared/arkSettings/`) but not in the server exe. If a setting still exists in the `.pak` files only, add it to `PAK_ONLY_KEYS` (`.claude/scripts/ark/catalog.mjs`).",
      newMissingKeys,
    ),
    ...section(
      "Possible new settings and launch options",
      "New names next to known settings in the exe. Some are internal code: check the patch notes or the wiki, then a real server, before adding one to the catalog.",
      newText.near,
    ),
    ...collapsedSection(
      "Property names near known settings, mostly internal code",
      newCode.near,
    ),
    ...collapsedSection(
      "Other new texts, mostly internal code",
      newText.others,
    ),
  ];
  writeOutput("report.md", report.join("\n\n") + "\n");
}

console.log(
  `Cartes : ${newMaps.length}, réglages disparus : ${newMissingKeys.length}, réglages possibles : ${newText.near.length}, autres noms : ${newText.others.length + newCode.near.length + newCode.others.length}.`,
);
