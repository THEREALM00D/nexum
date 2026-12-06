import { join } from "path";
import { GAME_SECTION, GUS_SECTION } from "../../../../shared/arkSettings";
import { MOTD_SETTINGS } from "../../../../shared/arkSettings/gus";
import { readArkIni, writeArkIni, type ArkIniFile } from "../config/arkIniFile";
import type { IniDocument } from "../config/iniDocument";
import { baseKey, entryOf, type IniEntry } from "../config/iniLine";
import { isModSection } from "../config/modSections";
import {
  GAME_INI_REL_PATH,
  GAME_USER_SETTINGS_REL_PATH,
} from "../gameUserSettingsIni";
import { isOwnKey, isOwnSection } from "./protectedKeys";

export interface IniCopy {
  /** Clés du jeu ajoutées ou modifiées chez la cible. */
  settings: string[];
  /** Clés du jeu retirées de la cible : elles reviennent au défaut. */
  resetSettings: string[];
  /** Sections de mods qui changent chez la cible. */
  modSettings: string[];
  /** Vrai si un fichier sera réécrit. */
  changes: boolean;
  /** Fichiers à écrire : rien tant que la copie n'est pas lancée. */
  write: () => void;
}

const FILES = [
  {
    path: GAME_USER_SETTINGS_REL_PATH,
    sections: [GUS_SECTION, MOTD_SETTINGS[0].section],
  },
  { path: GAME_INI_REL_PATH, sections: [GAME_SECTION] },
];

// Le jeu réécrit `2` en `2.000000` : même valeur. Seulement cette forme :
// comparer tout en nombres confondait deux longs identifiants Steam voisins.
const GAME_NUMBER = /^-?\d+\.\d{6}$/;

function comparable(value: string): string {
  const lower = value.toLowerCase();
  if (lower === "true" || lower === "false") return lower;
  return GAME_NUMBER.test(value)
    ? value.replace(/\.?0+$/, "")
    : value.replace(/^(-?\d+)\.0$/, "$1");
}

/** Valeurs d'une section par clé de base (clés répétées et indexées ensemble). */
function valuesByKey(entries: IniEntry[]): Map<string, string> {
  const values = new Map<string, string>();
  for (const { key, index, value } of entries) {
    const base = baseKey(key);
    const line = `${index ?? ""}=${comparable(value)}`;
    values.set(base, `${values.get(base) ?? ""}\n${line}`);
  }
  return values;
}

const entriesOf = (doc: IniDocument, section: string) =>
  doc.entryTexts(section).map(entryOf);

/** Clés (casse du fichier) qui diffèrent ; `removed` : absente de la source. */
function changedKeys(
  source: IniDocument,
  target: IniDocument,
  section: string,
  isOwn: (key: string) => boolean,
): { name: string; removed: boolean }[] {
  const entries = [
    ...entriesOf(source, section),
    ...entriesOf(target, section),
  ];
  const names = new Map<string, string>();
  for (const { key } of entries) {
    const base = baseKey(key);
    if (!isOwn(base) && !names.has(base))
      names.set(base, key.replace(/\[\d+\]$/, ""));
  }
  const before = valuesByKey(entriesOf(target, section));
  const after = valuesByKey(entriesOf(source, section));
  return [...names]
    .filter(([base]) => before.get(base) !== after.get(base))
    .map(([base, name]) => ({ name, removed: !after.has(base) }));
}

const neverOwn = () => false;

/**
 * INI de la cible avec les réglages de la source. Sections du jeu
 * identiques à celles de la source (une clé qu'elle n'a pas revient au défaut
 * du jeu), sauf les clés propres à chaque serveur. Sections de mods de la
 * source remplacées ; celles que seule la cible a restent. Un fichier sans
 * changement n'est pas réécrit (son `.backup` resterait utile).
 */
export function prepareIniCopy(
  sourcePath: string,
  targetPath: string,
  parts: { settings: boolean; modSettings: boolean },
): IniCopy {
  const settings: string[] = [];
  const resetSettings: string[] = [];
  const modSettings: string[] = [];
  const toWrite: { path: string; file: ArkIniFile }[] = [];
  for (const { path, sections } of FILES) {
    const { doc: source } = readArkIni(join(sourcePath, path));
    const target = readArkIni(join(targetPath, path));
    let changed = false;
    const replace = (section: string, isOwn: (key: string) => boolean) => {
      const keys = changedKeys(source, target.doc, section, isOwn);
      if (keys.length === 0) return [];
      changed = true;
      target.doc.replaceSection(section, source.entryTexts(section), isOwn);
      return keys;
    };
    if (parts.settings)
      for (const section of sections)
        for (const { name, removed } of replace(
          section,
          section === GUS_SECTION ? isOwnKey : neverOwn,
        ))
          (removed ? resetSettings : settings).push(name);
    if (parts.modSettings)
      for (const section of source
        .sections()
        .filter(isModSection)
        .filter((name) => !isOwnSection(name)))
        if (replace(section, neverOwn).length > 0) modSettings.push(section);
    if (changed) toWrite.push({ path: join(targetPath, path), file: target });
  }
  return {
    settings: [...new Set(settings)],
    resetSettings: [...new Set(resetSettings)],
    modSettings: [...new Set(modSettings)],
    changes: toWrite.length > 0,
    write: () => {
      for (const { path, file } of toWrite) writeArkIni(path, file);
    },
  };
}
