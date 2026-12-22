import { jsonLanguage } from "@codemirror/lang-json";

export interface JsonError {
  error: "syntax" | "duplicate";
  /** Ligne à corriger, null si inconnue. */
  line: number | null;
  /** Clé écrite deux fois dans le même objet (`duplicate`). */
  key?: string;
}

const lineAt = (text: string, position: number) =>
  text.slice(0, position).split("\n").length;

/**
 * Première erreur vue par l'analyseur de l'éditeur. `JSON.parse` ne donne pas
 * toujours de position, et garde sans rien dire la dernière valeur d'une clé
 * en double : deux modèles d'ACE collés à la suite (chacun avec son
 * `m_ACE_Settings`) perdaient le premier.
 */
export function findJsonError(
  text: string,
  kind: JsonError["error"],
): JsonError | null {
  let found: JsonError | null = null;
  jsonLanguage.parser.parse(text).iterate({
    enter: (nodeRef) => {
      if (found) return false;
      if (kind === "syntax") {
        if (nodeRef.type.isError)
          found = { error: "syntax", line: lineAt(text, nodeRef.from) };
        return undefined;
      }
      if (nodeRef.name !== "Object") return undefined;
      const keys = new Set<string>();
      for (const property of nodeRef.node.getChildren("Property")) {
        const name = property.getChild("PropertyName");
        if (!name) continue;
        const key = JSON.parse(text.slice(name.from, name.to)) as string;
        if (keys.has(key)) {
          found = { error: "duplicate", line: lineAt(text, name.from), key };
          return false;
        }
        keys.add(key);
      }
      return undefined;
    },
  });
  return found as JsonError | null;
}

/** Erreur d'un fichier JSON entier (objet ou liste), null s'il est valide. */
export function checkJson(text: string): JsonError | null {
  try {
    JSON.parse(text);
  } catch {
    return findJsonError(text, "syntax") ?? { error: "syntax", line: null };
  }
  return findJsonError(text, "duplicate");
}
