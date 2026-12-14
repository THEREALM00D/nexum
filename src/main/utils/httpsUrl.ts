/**
 * URL https seulement, sinon null. Pour tout ce qui part dans
 * `shell.openExternal` (un autre schéma, `file:` ou `search-ms:`, peut lancer
 * un programme) ou dans un `<img>` alors que la valeur vient d'un fichier,
 * d'une API ou du renderer.
 */
export function httpsUrl(value: string | undefined): string | null {
  try {
    return value && new URL(value).protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}
