import file from "./tokens.json";

// Lecture typée de tokens.json, partagée par le main et le renderer.
// tokens.json a la forme du design system Nexum (Claude Design) : c'est le
// même fichier des deux côtés, copié tel quel dans un sens ou dans l'autre.
// Les valeurs ne s'écrivent que là : rien à retaper dans le code.
// ⚠️ La page du design system réécrit le fichier à chaque enregistrement
// (hex en minuscules, clés ajoutées) : on ne lit que ce qui est déclaré
// ci-dessous, par nom de jeton, et un jeton manquant fait échouer le
// démarrage avec son nom plutôt que de laisser une couleur vide.

interface DesignToken {
  name: string;
  value: string | Record<string, string>;
}

interface TypeStyle {
  name: string;
  family?: string;
  fontSize: string;
  fontWeight?: number;
  lineHeight?: number;
  letterSpacing?: string;
}

interface TokensFile {
  color: { themes: { id: string }[]; tokens: DesignToken[] };
  type: {
    families: Record<string, string>;
    groups: { family?: string; styles: TypeStyle[] }[];
  };
  spacing: { tokens: DesignToken[] };
  radius: { tokens: DesignToken[] };
  shadow: { tokens: DesignToken[] };
  layout: { tokens: DesignToken[] };
}

const tokens: TokensFile = file;
const THEME = tokens.color.themes[0].id;

function find(list: DesignToken[], name: string): DesignToken {
  const token = list.find((entry) => entry.name === name);
  if (!token) throw new Error(`tokens.json : jeton « ${name} » introuvable`);
  return token;
}

// Valeur dans le thème (le seul, sombre) ; un hex est remis en majuscules
// pour rester comparable aux couleurs enregistrées des serveurs.
function valueOf(token: DesignToken): string {
  const value =
    typeof token.value === "string" ? token.value : token.value[THEME];
  if (!value) throw new Error(`tokens.json : « ${token.name} » sans valeur`);
  return /^#[0-9a-f]{3,8}$/i.test(value) ? value.toUpperCase() : value;
}

const color = (name: string) => valueOf(find(tokens.color.tokens, name));

// "1280px" → 1280
function pixels(list: DesignToken[], name: string): number {
  const value = valueOf(find(list, name));
  const match = /^(-?[\d.]+)px$/.exec(value);
  if (!match) throw new Error(`tokens.json : « ${name} » n'est pas en px`);
  return Number(match[1]);
}

export const COLOR = {
  ink: color("ink"),
  graphite: color("graphite"),
  raised: color("raised"),
  line: color("line"),
  steel: color("steel"),
  paper: color("paper"),
  signal: color("signal"),
  signalDeep: color("signal-deep"),
  alert: color("alert"),
  critical: color("critical"),
  criticalLight: color("critical-light"),
  thunderstore: color("registry-thunderstore"),
  hexium: color("registry-hexium"),
} as const;

/** Couleurs d'identité des serveurs (jetons `server-*`), dans l'ordre du fichier. */
export const SERVER_COLOR_VALUES: readonly string[] = tokens.color.tokens
  .filter((token) => token.name.startsWith("server-"))
  .map(valueOf);

function family(key: string): string {
  const stack = tokens.type.families[key];
  if (!stack) throw new Error(`tokens.json : police « ${key} » introuvable`);
  return stack;
}

export const FONT = {
  sans: family("sans"),
  mono: family("mono"),
  display: family("display"),
} as const;

export type TypographyName =
  | "display"
  | "h1"
  | "h6"
  | "stat"
  | "body1"
  | "body2"
  | "overline"
  | "micro"
  | "code"
  | "address";

// Alias plutôt qu'interface : assignable au CSSProperties de MUI (qui a une
// signature d'index), une interface ne l'est pas.
export type TypographyStyle = {
  fontFamily?: string;
  fontStretch?: string;
  fontSize?: string;
  fontWeight?: number;
  lineHeight?: number;
  letterSpacing?: string;
};

const rem = (px: number) => `${px / 16}rem`;

/**
 * Style d'une variante de texte, taille en rem. Police : celle du style,
 * sinon de son groupe ; pas posée pour `sans`, la police de base du thème.
 * Archivo n'est la typo de marque qu'en largeur 125 % (Archivo Expanded) :
 * tout style en police display la reçoit.
 */
export function typographyStyle(name: TypographyName): TypographyStyle {
  const style = tokens.type.groups
    .flatMap((group) =>
      group.styles.map((entry) => ({
        ...entry,
        family: entry.family ?? group.family,
      })),
    )
    .find((entry) => entry.name === name);
  if (!style) throw new Error(`tokens.json : style « ${name} » introuvable`);
  const size = /^([\d.]+)px$/.exec(style.fontSize);
  if (!size) throw new Error(`tokens.json : taille de « ${name} » pas en px`);
  const ownFamily = style.family && style.family !== "sans";
  return {
    ...(ownFamily && { fontFamily: family(style.family as string) }),
    ...(style.family === "display" && { fontStretch: "125%" }),
    fontSize: rem(Number(size[1])),
    ...(style.fontWeight !== undefined && { fontWeight: style.fontWeight }),
    ...(style.lineHeight !== undefined && { lineHeight: style.lineHeight }),
    ...(style.letterSpacing !== undefined && {
      letterSpacing: style.letterSpacing,
    }),
  };
}

export const SPACING_UNIT = pixels(tokens.spacing.tokens, "space-1");
export const RADIUS = pixels(tokens.radius.tokens, "radius-base");
export const CONTENT_MAX_WIDTH = pixels(
  tokens.layout.tokens,
  "content-max-width",
);
export const WIDE_CONTENT_MAX_WIDTH = pixels(
  tokens.layout.tokens,
  "content-max-width-wide",
);
export const NOTIFICATION_SHADOW = valueOf(
  find(tokens.shadow.tokens, "shadow-notification"),
);
