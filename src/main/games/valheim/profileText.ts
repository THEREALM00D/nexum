import { parseValheimModCode } from "../../../shared/valheimModCode";

/**
 * Extrait les codes de mods ("Auteur-Nom-Major.Minor.Patch") d'un export.r2x
 * (YAML écrit par r2modman/Gale : liste d'objets
 * { name, version: { major, minor, patch } }).
 */
export function extractModRefsFromR2x(yamlContent: string): string[] {
  const pattern =
    /name:\s*["']?([^"'\n\r]+?)["']?\r?\n[\s\S]*?major:\s*(\d+)\r?\n\s*minor:\s*(\d+)\r?\n\s*patch:\s*(\d+)/g;
  return [...yamlContent.matchAll(pattern)].map(
    ([, name, major, minor, patch]) =>
      `${name.trim()}-${major}.${minor}.${patch}`,
  );
}

function isModCode(text: string): boolean {
  if (/\s/.test(text)) return false;
  return /^\d+\.\d+/.test(parseValheimModCode(text)?.version ?? "");
}

/** JSON { mods: [{ modRef: "Auteur-Nom-Version" }] } (ou `dependency_string`). */
function codesFromJson(text: string): string[] {
  try {
    const json = JSON.parse(text) as { mods?: unknown } | null;
    if (!Array.isArray(json?.mods)) return [];
    return (json.mods as (Record<string, unknown> | null)[])
      .map((mod) => mod?.modRef ?? mod?.dependency_string)
      .filter(
        (ref): ref is string => typeof ref === "string" && isModCode(ref),
      );
  } catch {
    return []; // pas du JSON
  }
}

/** YAML simplifié : `version: "X.Y.Z"` sur la ligne qui suit `name:`. */
function codesFromSimpleYaml(text: string): string[] {
  const pattern =
    /name:[ \t]*["']?([^"'\s]+)["']?[^\n]*\n[^\n]*version:[ \t]*["']?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?)/g;
  return [...text.matchAll(pattern)].map(
    ([, name, version]) => `${name}-${version}`,
  );
}

/** Un code par ligne, lignes `#` ignorées. */
function codesFromLines(text: string): string[] {
  return text
    .split(/[\r\n]+/)
    .map((line) => line.trim())
    .filter((line) => !line.startsWith("#") && isModCode(line));
}

/** Codes de mods d'un profil décodé, quel que soit son format ; vide si aucun. */
export function parseProfileText(text: string): string[] {
  const readers = [
    codesFromJson,
    (content: string) =>
      content.includes("versionNumber") ? extractModRefsFromR2x(content) : [],
    codesFromSimpleYaml,
    codesFromLines,
  ];
  for (const read of readers) {
    const codes = read(text);
    if (codes.length > 0) return codes;
  }
  return [];
}
