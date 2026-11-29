import { createTheme } from "@mui/material";
import type { CSSProperties } from "react";

// Variantes de texte propres à Nexum, utilisables avec <Typography variant>
// et sx={{ typography: "…" }}.
declare module "@mui/material/styles" {
  interface TypographyVariants {
    display: CSSProperties;
    stat: CSSProperties;
    micro: CSSProperties;
    code: CSSProperties;
    address: CSSProperties;
  }
  interface TypographyVariantsOptions {
    display?: CSSProperties;
    stat?: CSSProperties;
    micro?: CSSProperties;
    code?: CSSProperties;
    address?: CSSProperties;
  }
}

declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    display: true;
    stat: true;
    micro: true;
    code: true;
    address: true;
  }
}

// Palette d'interface Nexum, alignée sur les couleurs du logo (kit de marque) :
// fond, texte et vert sont ceux du logo ; surfaces, bordures et texte gris
// viennent de l'aperçu social du même kit. Utiliser ces constantes plutôt que
// des hex en dur.
export const NEXUM = {
  ink: "#0E1116", // fond principal (fond du logo)
  graphite: "#161B22", // surfaces, panneaux, barre latérale
  raised: "#1C222B", // élément posé sur une surface Graphite
  steel: "#8B95A5", // texte secondaire
  paper: "#E6EAF0", // texte principal (barres du logo)
  signal: "#22C55E", // accent + statut « en ligne » (vert du logo)
  signalDeep: "#16A34A", // vert du logo sur fond clair / variante foncée
  alert: "#F2A33A", // avertissements, redémarrage
  critical: "#E5484D", // erreurs, crash, actions destructives
  criticalLight: "#F07175", // texte d'erreur sur une surface (6,0:1)
  line: "#252B35", // séparateurs, bordures
  // Pastilles de registre de mods Valheim (RegistryChip) : hors des couleurs
  // de statut (vert/orange/rouge) pour ne pas être lues comme un état.
  thunderstore: "#4EA8F5", // bleu
  hexium: "#B48CF2", // violet
} as const;

// Mise en page : largeur max du contenu, centré dans la zone principale
// (grands écrans). COMPACT_MEDIA = écrans de portable (1366×768, 1920×1080
// à 125-150 %) : marges réduites pour garder de la place aux listes.
export const CONTENT_MAX_WIDTH = 1280;
export const COMPACT_MEDIA = "@media (max-height: 820px), (max-width: 1100px)";
export const NARROW_WINDOW_QUERY = "(max-width: 1100px)";
// Hauteur d'un champ `size="small"` (mesurée : 37 px). Un bouton posé à
// côté prend cette hauteur, sans marge ajustée à la main (`mt: 0.5` ne
// tombait juste nulle part : boutons de 40 px décalés vers le bas).
export const SMALL_FIELD_HEIGHT = 37;
export const FIELD_ICON_BUTTON_SX = {
  width: SMALL_FIELD_HEIGHT,
  height: SMALL_FIELD_HEIGHT,
  flexShrink: 0,
} as const;
// Liste qui peut dépasser une dizaine de lignes au milieu d'une page :
// elle défile seule (en-tête de tableau fixe), la page ne bouge pas.
// Listes de cartes (chaque carte a sa table) : un peu plus haut.
export const LIST_MAX_HEIGHT = "clamp(220px, 40vh, 400px)";
export const CARD_LIST_MAX_HEIGHT = "clamp(320px, 60vh, 640px)";

// Polices de la marque (chargées dans main.tsx via @fontsource)
export const FONT_SANS = '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif';
export const FONT_MONO =
  '"IBM Plex Mono", Consolas, "Cascadia Mono", monospace';
// Avec fontStretch 125 % : Archivo Expanded, la typo de marque des titres
export const FONT_DISPLAY =
  '"Archivo Variable", "Segoe UI", system-ui, sans-serif';

// Contour au clavier d'un ButtonBase nu, qui n'a aucun retour de focus visible
export const FOCUS_RING_SX = {
  "&.Mui-focusVisible": {
    outline: "2px solid",
    outlineColor: "primary.main",
    outlineOffset: 2,
  },
} as const;

const rem = (px: number) => `${px / 16}rem`;

const DISPLAY_TEXT = {
  fontFamily: FONT_DISPLAY,
  fontStretch: "125%",
  fontWeight: 700,
} as const;

// Ombre MUI d'élévation 6 (shadows[6]), illisible avant createTheme
const NOTIFICATION_SHADOW =
  "0 3px 5px -1px rgba(0,0,0,0.2), 0 6px 10px 0 rgba(0,0,0,0.14), 0 1px 18px 0 rgba(0,0,0,0.12)";

export const darkTheme = createTheme({
  palette: {
    mode: "dark",
    // Signal est clair : texte des boutons pleins en Ink pour rester lisible
    primary: {
      main: NEXUM.signal,
      dark: NEXUM.signalDeep,
      contrastText: NEXUM.ink,
    },
    success: { main: NEXUM.signal, contrastText: NEXUM.ink },
    warning: { main: NEXUM.alert, contrastText: NEXUM.ink },
    error: {
      main: NEXUM.critical,
      light: NEXUM.criticalLight,
      contrastText: NEXUM.ink,
    },
    // Info neutre : chaque teinte est déjà prise (vert / orange / rouge =
    // statuts, SERVER_COLORS = identité des serveurs). Le bleu de MUI se
    // lisait comme la couleur d'un serveur. Rendu des Alert : MuiAlert.
    info: { main: NEXUM.steel, contrastText: NEXUM.ink },
    background: {
      default: NEXUM.ink,
      paper: NEXUM.graphite,
    },
    text: {
      primary: NEXUM.paper,
      secondary: NEXUM.steel,
    },
    divider: NEXUM.line,
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: FONT_SANS,
    display: {
      ...DISPLAY_TEXT,
      fontSize: rem(26),
      lineHeight: 1.15,
      letterSpacing: "-0.01em",
    },
    h1: {
      ...DISPLAY_TEXT,
      fontSize: rem(24),
      lineHeight: 1.2,
      letterSpacing: "normal",
    },
    h6: { fontWeight: 600 },
    stat: { fontWeight: 600, fontSize: rem(32), lineHeight: 1 },
    body1: { fontSize: rem(14) },
    body2: { fontSize: rem(13) },
    overline: {
      fontSize: rem(11),
      fontWeight: 600,
      lineHeight: 1.4,
      letterSpacing: "0.08em",
    },
    micro: { fontSize: rem(11), fontWeight: 500, lineHeight: 1.4 },
    code: { fontFamily: FONT_MONO, fontSize: rem(13), fontWeight: 400 },
    address: { fontFamily: FONT_MONO, fontSize: rem(18), fontWeight: 500 },
  },
  components: {
    MuiTypography: {
      defaultProps: {
        variantMapping: { display: "h1", stat: "div" },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 500 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none" },
      },
    },
    // MUI dériverait fond et texte de info.light (gris délavé) : une info
    // est une surface Raised bordée, texte Paper, icône Steel. Même rendu
    // pour les notifications (variant filled).
    MuiAlert: {
      styleOverrides: {
        root: {
          variants: (["standard", "filled"] as const).map((variant) => ({
            props: { severity: "info" as const, variant },
            style: {
              backgroundColor: NEXUM.raised,
              color: NEXUM.paper,
              border: `1px solid ${NEXUM.line}`,
              "& .MuiAlert-icon": { color: NEXUM.steel },
              // Notification : sans couleur pleine ni ombre (Alert en
              // elevation 0), elle se perdait sur les cartes Graphite.
              ...(variant === "filled" && { boxShadow: NOTIFICATION_SHADOW }),
            },
          })),
        },
      },
    },
  },
});
