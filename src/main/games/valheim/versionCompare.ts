/**
 * Compare deux versions de mods (`Majeur.Mineur.Patch`, plus une prerelease
 * `-beta.2` chez Hexium). Négatif si `left < right`, 0 si égales, positif
 * si `left > right`.
 * Précédence semver : cœur numérique, puis une version finale passe devant
 * ses prereleases (`0.1.0-beta.3` < `0.1.0`), puis les identifiants de la
 * prerelease un à un. Métadonnées `+…` ignorées. Les parties absentes du cœur
 * valent 0 ; une partie non numérique se compare comme du texte.
 */
export function compareVersions(left: string, right: string): number {
  const first = splitVersion(left);
  const second = splitVersion(right);
  const coreDiff = compareIdentifiers(first.core, second.core, "0");
  if (coreDiff !== 0) return coreDiff;
  if (!first.prerelease.length || !second.prerelease.length)
    return second.prerelease.length - first.prerelease.length;
  return compareIdentifiers(first.prerelease, second.prerelease, null);
}

/** Version de test (`0.1.0-beta.2`, Hexium seulement). */
export function isPrerelease(version: string): boolean {
  return splitVersion(version).prerelease.length > 0;
}

function splitVersion(version: string): {
  core: string[];
  prerelease: string[];
} {
  const withoutBuild = version.split("+")[0];
  const dashIndex = withoutBuild.indexOf("-");
  if (dashIndex === -1)
    return { core: withoutBuild.split("."), prerelease: [] };
  return {
    core: withoutBuild.slice(0, dashIndex).split("."),
    prerelease: withoutBuild.slice(dashIndex + 1).split("."),
  };
}

// `missing` : valeur d'une partie absente ; `null` = la liste la plus courte
// passe devant (règle semver des prereleases).
function compareIdentifiers(
  left: string[],
  right: string[],
  missing: string | null,
): number {
  for (let index = 0; index < Math.max(left.length, right.length); index++) {
    const leftPart = left[index] ?? missing;
    const rightPart = right[index] ?? missing;
    if (leftPart === null || rightPart === null)
      return leftPart === null ? -1 : 1;
    const diff = compareIdentifier(leftPart, rightPart);
    if (diff !== 0) return diff;
  }
  return 0;
}

// Numérique entre eux, numérique avant texte, texte en ordre lexical.
function compareIdentifier(left: string, right: string): number {
  const leftNumber = /^\d+$/.test(left) ? Number(left) : NaN;
  const rightNumber = /^\d+$/.test(right) ? Number(right) : NaN;
  const leftIsNumber = Number.isFinite(leftNumber);
  const rightIsNumber = Number.isFinite(rightNumber);
  if (leftIsNumber && rightIsNumber) return leftNumber - rightNumber;
  if (leftIsNumber !== rightIsNumber) return leftIsNumber ? -1 : 1;
  return left < right ? -1 : left > right ? 1 : 0;
}
