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
import { isOwnKey } from "./protectedKeys";

export interface IniCopy {
  /** Clés du jeu qui changent chez la cible. */
  settings: string[];
  /** Sections de mods qui changent chez la cible. */
  modSettings: string[];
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

// `XPMultiplier=2` et `2.000000` (réécrit par le jeu), `True` et `true` :
// même valeur, pas un changement.
function comparable(value: string): string {
  const number = Number(value);
  return value !== "" && Number.isFinite(number)
    ? String(number)
    : value.toLowerCase() === "true" || value.toLowerCase() === "false"
      ? value.toLowerCase()
      : value;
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

/** Clés (casse du fichier) dont la valeur diffère entre les deux sections. */
function changedKeys(
  source: IniDocument,
  target: IniDocument,
  section: string,
  isOwn: (key: string) => boolean,
): string[] {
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
    .map(([, name]) => name);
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
        settings.push(
          ...replace(section, section === GUS_SECTION ? isOwnKey : neverOwn),
        );
    if (parts.modSettings)
      for (const section of source.sections().filter(isModSection))
        if (replace(section, neverOwn).length > 0) modSettings.push(section);
    if (changed) toWrite.push({ path: join(targetPath, path), file: target });
  }
  return {
    settings: [...new Set(settings)],
    modSettings: [...new Set(modSettings)],
    write: () => {
      for (const { path, file } of toWrite) writeArkIni(path, file);
    },
  };
}
