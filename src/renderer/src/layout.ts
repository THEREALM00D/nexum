// Mise en page : largeur max du contenu, centré dans la zone principale
// (grands écrans). COMPACT_MEDIA = écrans de portable (1366×768, 1920×1080
// à 125-150 %) : marges réduites pour garder de la place aux listes.
// Valeurs dans `@shared/design/tokens.json`. WIDE : pages de listes et
// Dashboard (WIDE_PAGES d'`App.tsx`), toute la largeur d'un écran de bureau
// où 1280 px tronquait chemins et colonnes ; plafonnée pour un écran
// ultra-large, où une ligne de liste deviendrait illisible.
export {
  CONTENT_MAX_WIDTH,
  WIDE_CONTENT_MAX_WIDTH,
} from "@shared/design/tokens";
export const COMPACT_MEDIA = "@media (max-height: 820px), (max-width: 1100px)";
export const NARROW_WINDOW_QUERY = "(max-width: 1100px)";
// Fenêtre basse (1366×768 moins la barre des tâches, 1080p à 150 %) : le
// sous-titre des pages est masqué pour laisser la hauteur aux listes.
export const SHORT_WINDOW_MEDIA = "@media (max-height: 720px)";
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

// Liste qui défile seule, le bouton Ajouter / Importer reste dessous. Marge
// droite : la barre de défilement ne colle pas au contenu.
// Lignes (mondes Dragonwilds, joueurs Palworld, serveurs cibles ARK) :
export const ROW_LIST_SX = {
  maxHeight: LIST_MAX_HEIGHT,
  overflowY: "auto",
  pr: 0.5,
} as const;
// Cartes (conteneurs d'apparition, coûts de fabrication ARK), masquée vide :
export const CARD_LIST_SX = {
  maxHeight: CARD_LIST_MAX_HEIGHT,
  overflowY: "auto",
  pr: 0.5,
  "&:empty": { display: "none" },
} as const;
