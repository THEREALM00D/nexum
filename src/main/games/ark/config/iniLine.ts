// Lecture d'une ligne d'INI d'ARK pour `IniDocument` : sections et clés en
// minuscules (le jeu ignore la casse), `Key[3]` gardé avec son index.

export const SECTION_RE = /^\s*\[([^\]]+)\]\s*$/;
export const ENTRY_RE = /^\s*([^;=\s][^=]*?)\s*=(.*)$/;
export const INDEX_RE = /^(.*?)\[(\d+)\]$/;

export interface Line {
  text: string;
  /** Section où se trouve la ligne (en minuscules), "" avant la 1re. */
  section: string;
  /** Clé complète (`Key` ou `Key[3]`), en minuscules ; null hors entrée. */
  key: string | null;
}

export interface IniEntry {
  /** Clé telle qu'écrite dans le fichier (casse et index compris). */
  key: string;
  /** Index de `Key[n]`, null pour une clé simple ou répétée. */
  index: number | null;
  value: string;
}

export const normalize = (name: string) => name.trim().toLowerCase();
export const baseKey = (key: string) =>
  normalize(key.match(INDEX_RE)?.[1] ?? key);

export function parseLine(text: string, section: string): Line {
  const header = text.match(SECTION_RE);
  if (header) return { text, section: normalize(header[1]), key: null };
  const entry = text.match(ENTRY_RE);
  return { text, section, key: entry ? normalize(entry[1]) : null };
}

/** Entrée d'une ligne `Key=valeur` (clé avec la casse du fichier). */
export function entryOf(text: string): IniEntry {
  const match = text.match(ENTRY_RE);
  const key = match?.[1] ?? "";
  const index = key.match(INDEX_RE);
  return {
    key,
    index: index ? Number(index[2]) : null,
    value: (match?.[2] ?? "").trim(),
  };
}

/**
 * Position de la dernière ligne du dernier bloc d'une section (avant ses
 * lignes vides finales), -1 si elle n'existe pas.
 */
export function sectionEnd(lines: Line[], wanted: string): number {
  const isHeader = (line: Line) =>
    line.key === null && line.section === wanted && SECTION_RE.test(line.text);
  const header = lines.findLastIndex(isHeader);
  if (header === -1) return -1;
  let end = header;
  for (let position = header + 1; position < lines.length; position += 1) {
    const line = lines[position];
    if (line.section !== wanted || SECTION_RE.test(line.text)) break;
    if (line.text.trim() !== "") end = position;
  }
  return end;
}
