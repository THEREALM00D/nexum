/** Code d'un mod Thunderstore / Hexium : `Auteur-Nom-Version`. */
export interface ValheimModCode {
  namespace: string;
  name: string;
  version: string;
}

// Auteur le plus court possible (il peut contenir un tiret : `LVH-IT`), nom
// sans tiret, version semver complète (Hexium accepte `0.1.0-beta.2`).
const SEMVER_CODE =
  /^(.+?)-([^-]+)-(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?)$/;

/**
 * Découpe un code de mod. ⚠️ Jamais `code.split("-")` : la version d'un mod
 * Hexium peut contenir des tirets. Règle vérifiée sur toutes les versions
 * Valheim des deux registres. Version hors semver : dernier segment, comme
 * avant. Moins de trois segments : `null`.
 */
export function parseValheimModCode(code: string): ValheimModCode | null {
  const match = SEMVER_CODE.exec(code);
  if (match) return { namespace: match[1], name: match[2], version: match[3] };
  const parts = code.split("-");
  if (parts.length < 3) return null;
  return {
    namespace: parts.slice(0, -2).join("-"),
    name: parts[parts.length - 2],
    version: parts[parts.length - 1],
  };
}
