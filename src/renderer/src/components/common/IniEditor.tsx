import { useEffect, useRef } from "react";
import { Box } from "@mui/material";
import { useTheme } from "@mui/material/styles";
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
import {
  StreamLanguage,
  foldGutter,
  foldKeymap,
  syntaxHighlighting,
} from "@codemirror/language";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { properties } from "@codemirror/legacy-modes/mode/properties";
import {
  iniEditorTheme,
  iniFolding,
  iniHighlight,
  iniPhrases,
} from "./iniEditorStyle";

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
  const { t, i18n } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const editable = useRef(new Compartment());
  const labelled = useRef(new Compartment());
  const translated = useRef(new Compartment());
  // Valeurs courantes lues par l'écouteur et par `extensions()`, créés une
  // seule fois.
  const current = useRef({ onChange, readOnly, ariaLabel, placeholder, t });
  current.current = { onChange, readOnly, ariaLabel, placeholder, t };
  // ⚠️ CodeMirror garde les lignes sans leur fin : une saisie rend le texte
  // avec celle du fichier (CRLF pour les INI d'ARK).
  const eolRef = useRef(lineEnding(value));

  const extensions = (): Extension[] => {
    const props = current.current;
    return [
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
      iniEditorTheme(theme),
      keymap.of([
        ...defaultKeymap,
        ...historyKeymap,
        ...searchKeymap,
        ...foldKeymap,
      ]),
      editable.current.of(EditorState.readOnly.of(props.readOnly)),
      labelled.current.of(contentLabel(props.ariaLabel)),
      translated.current.of([
        iniPhrases(props.t),
        placeholderExtension(props.placeholder ?? ""),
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
        iniPhrases(t),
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
