import { useEffect, useRef } from "react";
import { Box } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Annotation, Compartment, EditorState } from "@codemirror/state";
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  placeholder as placeholderExtension,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import {
  StreamLanguage,
  foldGutter,
  foldKeymap,
  syntaxHighlighting,
} from "@codemirror/language";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { properties } from "@codemirror/legacy-modes/mode/properties";
import { FONT_MONO } from "../../theme";
import { iniFolding, iniHighlight } from "./iniEditorStyle";

// Fin de ligne la plus fréquente du fichier (CRLF pour les INI d'ARK).
function lineEnding(text: string): string {
  const crlf = text.split("\r\n").length - 1;
  const lf = text.split("\n").length - 1 - crlf;
  return crlf >= lf && crlf > 0 ? "\r\n" : "\n";
}
const textOf = (state: EditorState, eol: string) =>
  state.doc.sliceString(0, state.doc.length, eol);
// Texte remplacé par le composant (autre fichier, relecture) : pas une
// saisie, donc pas d'onChange.
const external = Annotation.define<boolean>();

const contentLabel = (label: string) =>
  EditorView.contentAttributes.of({ "aria-label": label, spellcheck: "false" });

interface Props {
  value: string;
  onChange: (value: string) => void;
  readOnly: boolean;
  ariaLabel: string;
  placeholder?: string;
}

/**
 * Éditeur de fichier INI (CodeMirror 6) : sections, clés, valeurs et
 * commentaires en couleur, numéros de ligne, sections repliables, recherche
 * (Ctrl+F), lignes longues sans repli (défilement horizontal). Le texte reste
 * tel quel : rien n'est reformaté.
 */
export default function IniEditor({
  value,
  onChange,
  readOnly,
  ariaLabel,
  placeholder,
}: Props) {
  const theme = useTheme();
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const editable = useRef(new Compartment());
  const labelled = useRef(new Compartment());
  // Dernier onChange : l'écouteur de CodeMirror est créé une seule fois.
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  // ⚠️ CodeMirror garde les lignes sans leur fin : une saisie rend le texte
  // avec celle du fichier (CRLF pour les INI d'ARK). Le texte chargé n'est
  // jamais renvoyé (annotation `external`) : un fichier aux fins mélangées
  // différait sinon dès l'ouverture et l'onglet se croyait modifié.
  const eolRef = useRef(lineEnding(value));

  useEffect(() => {
    if (!hostRef.current) return;
    const view = new EditorView({
      parent: hostRef.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          foldGutter(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          drawSelection(),
          history(),
          highlightSelectionMatches(),
          StreamLanguage.define(properties),
          iniFolding,
          syntaxHighlighting(iniHighlight(theme)),
          keymap.of([
            ...defaultKeymap,
            ...historyKeymap,
            ...searchKeymap,
            ...foldKeymap,
          ]),
          placeholderExtension(placeholder ?? ""),
          editable.current.of(EditorState.readOnly.of(readOnly)),
          labelled.current.of(contentLabel(ariaLabel)),
          EditorView.updateListener.of((update) => {
            const typed = update.transactions.some(
              (transaction) =>
                transaction.docChanged && !transaction.annotation(external),
            );
            if (typed)
              onChangeRef.current(textOf(update.state, eolRef.current));
          }),
        ],
      }),
    });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Créé une fois ; valeur, lecture seule et libellé suivis ci-dessous.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Valeur changée de l'extérieur (autre fichier, relecture) : remplacée.
  useEffect(() => {
    eolRef.current = lineEnding(value);
    const view = viewRef.current;
    if (!view || textOf(view.state, eolRef.current) === value) return;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
      annotations: external.of(true),
    });
  }, [value]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: editable.current.reconfigure(EditorState.readOnly.of(readOnly)),
    });
  }, [readOnly]);

  // Fichier affiché changé : le nom accessible suit.
  useEffect(() => {
    viewRef.current?.dispatch({
      effects: labelled.current.reconfigure(contentLabel(ariaLabel)),
    });
  }, [ariaLabel]);

  return (
    <Box
      ref={hostRef}
      sx={{
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        overflow: "hidden",
        opacity: readOnly ? 0.7 : 1,
        "& .cm-editor": {
          height: "clamp(320px, 60vh, 720px)",
          bgcolor: "background.paper",
          color: "text.primary",
        },
        "& .cm-editor.cm-focused": { outline: "none" },
        "& .cm-scroller": { typography: "code", fontFamily: FONT_MONO },
        "& .cm-gutters": {
          bgcolor: "background.paper",
          color: "text.disabled",
          borderRight: 1,
          borderColor: "divider",
        },
        "& .cm-activeLine, & .cm-activeLineGutter": {
          bgcolor: "action.hover",
        },
        "& .cm-selectionBackground, & .cm-focused .cm-selectionBackground": {
          bgcolor: "action.selected",
        },
        "& .cm-cursor": { borderLeftColor: "text.primary" },
        "& .cm-panels": {
          bgcolor: "background.default",
          color: "text.primary",
        },
      }}
    />
  );
}
