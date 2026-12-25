import { createTheme } from "@mui/material";
import type { CSSProperties } from "react";
import {
  COLOR,
  FONT,
  NOTIFICATION_SHADOW,
  RADIUS,
  SPACING_UNIT,
  typographyStyle,
} from "@shared/design/tokens";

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

// Palette d'interface Nexum, alignée sur les couleurs du logo (kit de marque).
// Valeurs dans `@shared/design/tokens.json` (source unique, aussi copiée
// par le design system) : utiliser ces constantes plutôt que des hex en dur.
export const NEXUM = COLOR;

// Constantes de mise en page (largeurs, listes qui défilent, champ +
// bouton) : layout.ts, réexportées ici.
export * from "./layout";

// Polices de la marque (chargées dans main.tsx via @fontsource)
export const FONT_SANS = FONT.sans;
export const FONT_MONO = FONT.mono;
// Avec fontStretch 125 % : Archivo Expanded, la typo de marque des titres
export const FONT_DISPLAY = FONT.display;

// Contour au clavier d'un ButtonBase nu, qui n'a aucun retour de focus visible
export const FOCUS_RING_SX = {
  "&.Mui-focusVisible": {
    outline: "2px solid",
    outlineColor: "primary.main",
    outlineOffset: 2,
  },
} as const;

// Supprimer sur chaque ligne d'une liste : neutre, rouge au survol et au
// focus clavier seulement (une colonne d'icônes rouges criait dans une
// longue liste). `error.light` : contraste sur une surface.
export const ROW_DELETE_ICON_SX = {
  color: "text.secondary",
  "&:hover, &.Mui-focusVisible": { color: "error.light" },
} as const;

/** Mini-puce d'une ligne de liste (mod Payant, Passif, À jour ; plugin Chargé…). */
export const ROW_CHIP_SX = {
  typography: "micro",
  height: 18,
  px: 0.5,
} as const;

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
  spacing: SPACING_UNIT,
  shape: { borderRadius: RADIUS },
  // Échelle de texte : tokens.json (`type.groups`)
  typography: {
    fontFamily: FONT_SANS,
    display: typographyStyle("display"),
    h1: typographyStyle("h1"),
    h6: typographyStyle("h6"),
    stat: typographyStyle("stat"),
    body1: typographyStyle("body1"),
    body2: typographyStyle("body2"),
    overline: typographyStyle("overline"),
    micro: typographyStyle("micro"),
    code: typographyStyle("code"),
    address: typographyStyle("address"),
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
