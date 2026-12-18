/** Objet simple (ni `null` ni tableau) : valeur lue dans un fichier ou reçue. */
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
