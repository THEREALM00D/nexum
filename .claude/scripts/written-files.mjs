#!/usr/bin/env node
// Liste les dossiers dans lesquels un vrai serveur a écrit depuis un moment
// donné : nombre de fichiers écrits, leur taille, dernière écriture. Sert à
// l'inventaire des données d'un jeu (skill /new-game, étape 1). Lecture seule.
// Usage : node .claude/scripts/written-files.mjs <dossier> [<dossier>…] --since <moment> [--depth <N>]
//   <moment> : heure du jour (21:30), date et heure (2026-12-22T21:30), date
//   seule (minuit), toujours en heure locale, ou durée (45m, 2h, 1d)
//   --depth N : regroupe par les N premiers niveaux sous chaque dossier
//   %VAR% : variable d'environnement (%LOCALAPPDATA%, %APPDATA%, %USERPROFILE%)
//   ex. : node .claude/scripts/written-files.mjs "E:/test/MonJeu" "%LOCALAPPDATA%" "%APPDATA%" --since 21:30 --depth 2
// Un fichier supprimé n'apparaît pas, ni un fichier réécrit à l'identique sans
// changer sa date : comparer aussi la liste des fichiers avant / après si besoin.
// Les liens et jonctions ne sont pas suivis (boucles, dossiers hors du jeu) mais
// listés, comme les dossiers illisibles : rien n'est écarté sans le dire.
import { readdirSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const USAGE =
  "Usage : node .claude/scripts/written-files.mjs <dossier> [<dossier>…] --since <21:30 | 2026-12-22T21:30 | 45m | 2h | 1d> [--depth <N>]";

function fail(message) {
  console.error(message);
  process.exit(1);
}

function parseSince(text = "") {
  const duration = /^(\d+)([mhd])$/.exec(text);
  if (duration) {
    const unit = { m: 60_000, h: 3_600_000, d: 86_400_000 }[duration[2]];
    return Date.now() - Number(duration[1]) * unit;
  }
  const time = /^(\d{1,2}):(\d{2})$/.exec(text);
  if (time) {
    if (Number(time[1]) > 23 || Number(time[2]) > 59) return null;
    const today = new Date();
    today.setHours(Number(time[1]), Number(time[2]), 0, 0);
    return today.getTime();
  }
  // Date seule : `new Date` la lirait en UTC, pas en heure locale
  const localText = /^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T00:00` : text;
  const date = new Date(localText);
  return Number.isNaN(date.getTime()) ? null : date.getTime();
}

function expandVariables(text) {
  return text.replace(/%([^%]+)%/g, (_placeholder, name) => {
    const value = process.env[name];
    if (value === undefined) fail(`Variable %${name}% non définie`);
    return value;
  });
}

function parseArguments(cliArguments) {
  const folders = [];
  let since = null;
  let depth = null;
  for (let index = 0; index < cliArguments.length; index++) {
    const argument = cliArguments[index];
    if (argument === "--since") since = parseSince(cliArguments[++index]);
    else if (argument === "--depth") depth = Number(cliArguments[++index]);
    else folders.push(resolve(expandVariables(argument)));
  }
  if (folders.length === 0 || since === null) fail(USAGE);
  if (depth !== null && !(Number.isInteger(depth) && depth >= 0)) fail(USAGE);
  return { folders, since, depth };
}

/** Fichiers écrits depuis `since` sous `root`, regroupés par dossier. */
function scan(root, { since, depth }, report) {
  const pending = [root];
  while (pending.length > 0) {
    const folder = pending.pop();
    let entries;
    try {
      entries = readdirSync(folder, { withFileTypes: true });
    } catch (error) {
      report.unreadable.push(`${folder} (${error.code})`);
      continue;
    }
    for (const entry of entries) {
      const path = join(folder, entry.name);
      // Sous Windows, tout point d'analyse (jonction, fichier OneDrive en
      // ligne) est vu comme un lien
      if (entry.isSymbolicLink()) {
        report.links.push(path);
        continue;
      }
      if (entry.isDirectory()) {
        pending.push(path);
        continue;
      }
      if (!entry.isFile()) continue;
      let stats;
      try {
        stats = statSync(path);
      } catch (error) {
        report.unreadable.push(`${path} (${error.code})`);
        continue;
      }
      if (stats.mtimeMs < since) continue;
      const parts = relative(root, folder).split(sep).filter(Boolean);
      const shown = depth === null ? parts : parts.slice(0, depth);
      const key = join(root, ...shown);
      const group = report.groups.get(key) ?? {
        files: 0,
        bytes: 0,
        lastWrite: 0,
        examples: [],
      };
      group.files++;
      group.bytes += stats.size;
      group.lastWrite = Math.max(group.lastWrite, stats.mtimeMs);
      if (group.examples.length < 3) group.examples.push(entry.name);
      report.groups.set(key, group);
    }
  }
}

function formatSize(bytes) {
  const units = ["o", "Ko", "Mo", "Go"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

const formatTime = (time) => new Date(time).toLocaleString("fr-FR");

function printList(title, items) {
  if (items.length === 0) return;
  console.log(`\n${title} (${items.length}) :`);
  for (const item of items) console.log(`  ${item}`);
}

const options = parseArguments(process.argv.slice(2));
const report = { groups: new Map(), unreadable: [], links: [], missing: [] };
for (const folder of options.folders) {
  let isDirectory = false;
  try {
    isDirectory = statSync(folder).isDirectory();
  } catch {
    // absent : noté ci-dessous
  }
  if (isDirectory) scan(folder, options, report);
  else report.missing.push(folder);
}

console.log(
  `Écrits depuis le ${formatTime(options.since)} (du plus récent au plus ancien) :\n`,
);
const rows = [...report.groups.entries()].sort(
  (first, second) => second[1].lastWrite - first[1].lastWrite,
);
if (rows.length === 0) console.log("Aucun fichier.");
for (const [folder, group] of rows) {
  const summary = `${formatTime(group.lastWrite)}  ${String(group.files).padStart(5)} fichier(s)  ${formatSize(group.bytes).padStart(9)}`;
  console.log(`${summary}  ${folder}  (ex. : ${group.examples.join(", ")})`);
}
printList("Dossiers absents, donc rien écrit", report.missing);
printList("Liens et jonctions non suivis", report.links);
printList("Illisibles", report.unreadable);
