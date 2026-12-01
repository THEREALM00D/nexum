// Dossier de données d'un serveur ARK : `-saveddirsuffix=<nom>` fait
// utiliser `ShooterGame/Saved_<nom>/` à la place de `Saved/` pour tout
// (config, logs, mondes, métriques), vérifié sur un vrai serveur. Plusieurs
// cartes partagent ainsi une seule installation du jeu.

/** Nom du dossier `Saved` d'un serveur selon son suffixe (vide = `Saved`). */
export const arkSavedDirName = (suffix: string): string =>
  suffix ? `Saved_${suffix}` : "Saved";

/** Suffixe valide : lettres, chiffres, `_` (nom de dossier et ligne de commande). */
export const isArkSavedDirSuffix = (value: unknown): value is string =>
  typeof value === "string" && /^[A-Za-z0-9_]*$/.test(value);

/** Même dossier de serveur (séparateurs, `\` final et casse ignorés). */
export function sameServerFolder(first: string, second: string): boolean {
  const normalize = (path: string) =>
    path
      .replace(/[\\/]+/g, "\\")
      .replace(/\\$/, "")
      .toLowerCase();
  return !!first && !!second && normalize(first) === normalize(second);
}
