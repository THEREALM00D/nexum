import { CARD_LIST_MAX_HEIGHT } from "../../../../../../theme";

// Liste de cartes (conteneurs d'apparition, coûts de fabrication) : elle
// défile seule, « Ajouter » reste en dessous. Marge droite : la barre de
// défilement ne colle pas aux cartes.
export const CARD_LIST_SX = {
  maxHeight: CARD_LIST_MAX_HEIGHT,
  overflowY: "auto",
  pr: 0.5,
  "&:empty": { display: "none" },
} as const;
