import type { Theme } from "@mui/material/styles";
import type { Extension } from "@codemirror/state";
import {
  HighlightStyle,
  StreamLanguage,
  foldService,
  syntaxHighlighting,
} from "@codemirror/language";
import { properties } from "@codemirror/legacy-modes/mode/properties";
import { tags } from "@lezer/highlight";
import CodeEditor, { type CodeEditorProps } from "./CodeEditor";

/**
 * Couleurs d'un INI (mode `properties` : `header` = [Section], `def` = clé,
 * `quote` = valeur, `comment` = ligne `;`). Couleurs du thème, pas de hex :
 * section en vert, clé en texte clair, valeur en gris, commentaire estompé.
 */
const iniHighlight = (theme: Theme) =>
  HighlightStyle.define([
    {
      tag: tags.heading,
      color: theme.palette.primary.main,
      fontWeight: 600,
    },
    {
      tag: tags.definition(tags.variableName),
      color: theme.palette.text.primary,
    },
    { tag: tags.quote, color: theme.palette.text.secondary },
    {
      tag: tags.comment,
      color: theme.palette.text.disabled,
      fontStyle: "italic",
    },
  ]);

const SECTION_LINE = /^\s*\[[^\]]*\]/;

/**
 * Une section se replie de sa ligne `[Section]` jusqu'avant la suivante
 * (lignes vides de fin comprises) : `Game.ini` peut faire des centaines de
 * lignes, surtout dans `[/Script/ShooterGame.ShooterGameMode]`.
 */
const iniFolding = foldService.of((state, lineStart) => {
  const line = state.doc.lineAt(lineStart);
  if (!SECTION_LINE.test(line.text)) return null;
  let last = line;
  for (let number = line.number + 1; number <= state.doc.lines; number++) {
    const next = state.doc.line(number);
    if (SECTION_LINE.test(next.text)) break;
    if (next.text.trim() !== "") last = next;
  }
  return last.number > line.number ? { from: line.to, to: last.to } : null;
});

const iniLanguage = (theme: Theme): Extension => [
  StreamLanguage.define(properties),
  iniFolding,
  syntaxHighlighting(iniHighlight(theme)),
];

/** Éditeur de fichier INI : voir `CodeEditor`. */
export default function IniEditor(props: CodeEditorProps) {
  return <CodeEditor {...props} language={iniLanguage} />;
}
