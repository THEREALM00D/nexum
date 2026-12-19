import { alpha, type Theme } from "@mui/material/styles";
import type { TFunction } from "i18next";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { FONT_MONO } from "../../theme";

/**
 * Thème de l'éditeur, déclaré **sombre** (`dark: true`) : sinon les règles
 * claires du thème de base de CodeMirror gagnaient (sélection lavande sous
 * un texte clair, section repliée et panneau Ctrl+F sur fond blanc), avec
 * une spécificité plus forte qu'un `sx` posé autour.
 */
export const editorTheme = (theme: Theme) => {
  const { palette } = theme;
  const selection = alpha(palette.primary.main, 0.25);
  return EditorView.theme(
    {
      "&": {
        height: "clamp(320px, 60vh, 720px)",
        backgroundColor: palette.background.paper,
        color: palette.text.primary,
      },
      "&.cm-focused": { outline: "none" },
      ".cm-scroller": {
        fontFamily: FONT_MONO,
        fontSize: String(theme.typography.code.fontSize ?? ""),
      },
      ".cm-content": { caretColor: palette.text.primary },
      ".cm-cursor, .cm-dropCursor": { borderLeftColor: palette.text.primary },
      "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
        { backgroundColor: selection },
      ".cm-gutters": {
        backgroundColor: palette.background.paper,
        color: palette.text.disabled,
        borderRight: `1px solid ${palette.divider}`,
      },
      ".cm-activeLine, .cm-activeLineGutter": {
        backgroundColor: palette.action.hover,
      },
      ".cm-selectionMatch": {
        backgroundColor: alpha(palette.primary.main, 0.12),
      },
      ".cm-searchMatch": { backgroundColor: alpha(palette.warning.main, 0.25) },
      ".cm-searchMatch.cm-searchMatch-selected": {
        backgroundColor: alpha(palette.warning.main, 0.5),
      },
      ".cm-foldPlaceholder": {
        backgroundColor: palette.action.selected,
        border: "none",
        color: palette.text.secondary,
      },
      ".cm-panels": {
        backgroundColor: palette.background.default,
        color: palette.text.primary,
      },
      ".cm-panels.cm-panels-bottom": {
        borderTop: `1px solid ${palette.divider}`,
      },
      ".cm-textfield": {
        backgroundColor: palette.background.paper,
        border: `1px solid ${palette.divider}`,
        color: palette.text.primary,
      },
      ".cm-button": {
        backgroundImage: "none",
        backgroundColor: palette.action.hover,
        border: `1px solid ${palette.divider}`,
        color: palette.text.primary,
      },
    },
    { dark: true },
  );
};

// Textes affichés par CodeMirror (panneau Ctrl+F, repli, annonces) → clés
// `iniEditor.*` : sinon ils restaient en anglais.
const PHRASE_KEYS: Record<string, string> = {
  Find: "find",
  Replace: "replace",
  next: "next",
  previous: "previous",
  all: "all",
  "match case": "matchCase",
  regexp: "regexp",
  "by word": "byWord",
  replace: "replaceOne",
  "replace all": "replaceAll",
  close: "close",
  "current match": "currentMatch",
  "on line": "onLine",
  "replaced match on line $": "replacedMatchOnLine",
  "replaced $ matches": "replacedMatches",
  "Go to line": "goToLine",
  go: "go",
  "Fold line": "foldLine",
  "Unfold line": "unfoldLine",
  unfold: "unfold",
  "folded code": "foldedCode",
  to: "to",
  "Control character": "controlCharacter",
};

export const editorPhrases = (t: TFunction) =>
  EditorState.phrases.of(
    Object.fromEntries(
      Object.entries(PHRASE_KEYS).map(([phrase, key]) => [
        phrase,
        t(`iniEditor.${key}`),
      ]),
    ),
  );
