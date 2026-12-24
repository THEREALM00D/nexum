const TOKENS = /"(?:[^"\\]|\\.)*"|[{}[\],:]|[^\s{}[\],:"]+/g;
const INDENT = "  ";

/**
 * Remet un JSON **valide** en forme, un élément par ligne. Valeurs recopiées
 * telles quelles : `JSON.stringify` réécrirait `1.0` en `1` et arrondirait
 * les longs nombres.
 */
export function formatJson(text: string): string {
  const tokens = text.match(TOKENS) ?? [];
  let depth = 0;
  let result = "";
  const newLine = () => `\n${INDENT.repeat(depth)}`;
  tokens.forEach((token, index) => {
    const previous = tokens[index - 1];
    if (token === "}" || token === "]") {
      depth--;
      const isEmpty = previous === "{" || previous === "[";
      result += isEmpty ? token : newLine() + token;
      return;
    }
    if (previous === "{" || previous === "[" || previous === ",")
      result += newLine();
    result += token === ":" ? ": " : token;
    if (token === "{" || token === "[") depth++;
  });
  result += "\n";
  // Même fin de ligne que le texte reçu, sinon annuler la mise en forme
  // laisserait un texte différent du fichier.
  return text.includes("\r\n") ? result.replaceAll("\n", "\r\n") : result;
}
