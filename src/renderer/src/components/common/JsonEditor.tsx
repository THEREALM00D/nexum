import type { Theme } from "@mui/material/styles";
import type { Extension } from "@codemirror/state";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { json } from "@codemirror/lang-json";
import { tags } from "@lezer/highlight";
import CodeEditor, { type CodeEditorProps } from "./CodeEditor";

// Mêmes rôles que l'éditeur INI : clé en texte clair, valeur en gris.
const jsonHighlight = (theme: Theme) =>
  HighlightStyle.define([
    { tag: tags.propertyName, color: theme.palette.text.primary },
    {
      tag: [tags.string, tags.number, tags.bool, tags.null],
      color: theme.palette.text.secondary,
    },
    {
      tag: [tags.separator, tags.brace, tags.squareBracket],
      color: theme.palette.text.disabled,
    },
  ]);

const jsonLanguage = (theme: Theme): Extension => [
  json(),
  syntaxHighlighting(jsonHighlight(theme)),
];

/** Éditeur JSON (objets et listes repliables) : voir `CodeEditor`. */
export default function JsonEditor(props: CodeEditorProps) {
  return <CodeEditor {...props} language={jsonLanguage} />;
}
