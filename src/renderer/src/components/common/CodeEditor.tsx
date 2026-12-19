import { useEffect, useRef } from "react";
import { Box } from "@mui/material";
import { useTheme, type Theme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { Compartment, EditorState, type Extension } from "@codemirror/state";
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
import { foldGutter, foldKeymap } from "@codemirror/language";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { editorPhrases, editorTheme } from "./codeEditorStyle";

// Fin de ligne la plus fréquente du fichier (CRLF pour les INI d'ARK).
function lineEnding(text: string): string {
  const crlf = text.split("\r\n").length - 1;
  const lf = text.split("\n").length - 1 - crlf;
  return crlf >= lf && crlf > 0 ? "\r\n" : "\n";
}
const textOf = (state: EditorState, eol: string) =>
  state.doc.sliceString(0, state.doc.length, eol);

const contentLabel = (label: string) =>
  EditorView.contentAttributes.of({ "aria-label": label, spellcheck: "false" });

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly: boolean;
  ariaLabel: string;
  placeholder?: string;
  /**
   * Texte posé par la page à la demande de l'utilisateur (modèle ajouté) :
   * quand `value` le prend, c'est une modification que Ctrl+Z annule, pas un
   * nouveau document.
   */
  undoableValue?: string;
}

interface Props extends CodeEditorProps {
  /** Langage, couleurs et repli. Lu à la création du document seulement. */
  language: (theme: Theme) => Extension;
}

/**
 * Éditeur de texte (CodeMirror 6) commun à `IniEditor` et `JsonEditor` :
 * couleurs, numéros de ligne, blocs repliables, recherche (Ctrl+F), lignes
 * longues sans repli (défilement horizontal). Le texte reste tel quel : rien
 * n'est reformaté.
 */
export default function CodeEditor({
  language,
  value,
  onChange,
  readOnly,
  ariaLabel,
  placeholder,
  undoableValue,
}: Props) {
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const editable = useRef(new Compartment());
  const labelled = useRef(new Compartment());
  const translated = useRef(new Compartment());
  // Valeurs courantes lues par l'écouteur et par `extensions()`, créés une
  // seule fois.
  const props = { language, onChange, readOnly, ariaLabel, placeholder, t };
  const current = useRef(props);
  current.current = props;
  // ⚠️ CodeMirror garde les lignes sans leur fin : une saisie rend le texte
  // avec celle du fichier (CRLF pour les INI d'ARK).
  const eolRef = useRef(lineEnding(value));

  const extensions = (): Extension[] => {
    const latest = current.current;
    return [
      lineNumbers(),
      foldGutter(),
      highlightActiveLineGutter(),
      highlightActiveLine(),
      drawSelection(),
      history(),
      highlightSelectionMatches(),
      latest.language(theme),
      editorTheme(theme),
      keymap.of([
        ...defaultKeymap,
        ...historyKeymap,
        ...searchKeymap,
        ...foldKeymap,
      ]),
      editable.current.of(EditorState.readOnly.of(latest.readOnly)),
      labelled.current.of(contentLabel(latest.ariaLabel)),
      translated.current.of([
        editorPhrases(latest.t),
        placeholderExtension(latest.placeholder ?? ""),
      ]),
      EditorView.updateListener.of((update) => {
        if (update.docChanged)
          current.current.onChange(textOf(update.state, eolRef.current));
      }),
    ];
  };

  useEffect(() => {
    if (!hostRef.current) return;
    const view = new EditorView({
      parent: hostRef.current,
      state: EditorState.create({ doc: value, extensions: extensions() }),
    });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Créé une fois ; valeur, lecture seule, libellé et langue suivis
    // ci-dessous.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ⚠️ Valeur changée de l'extérieur (autre fichier, relecture à l'arrêt) :
  // un **nouveau document** (historique, sélection et replis à zéro). Un
  // simple remplacement entrait dans l'historique : Ctrl+Z ramenait le texte
  // de l'autre fichier, qu'Enregistrer écrivait à la place de celui-ci.
  // `setState` ne déclenche pas l'écouteur : le texte chargé n'est jamais
  // renvoyé (un fichier aux fins de ligne mélangées se croyait modifié).
  useEffect(() => {
    eolRef.current = lineEnding(value);
    const view = viewRef.current;
    if (!view || textOf(view.state, eolRef.current) === value) return;
    if (value === undoableValue) {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: value },
      });
      return;
    }
    view.setState(EditorState.create({ doc: value, extensions: extensions() }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: translated.current.reconfigure([
        editorPhrases(t),
        placeholderExtension(placeholder ?? ""),
      ]),
    });
  }, [t, i18n.language, placeholder]);

  return (
    <Box
      ref={hostRef}
      sx={{
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        overflow: "hidden",
        opacity: readOnly ? 0.7 : 1,
        // Focus clavier visible : CodeMirror retire son contour.
        "&:focus-within": { borderColor: "primary.main" },
      }}
    />
  );
}
