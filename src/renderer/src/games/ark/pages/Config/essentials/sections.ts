import {
  ESSENTIAL_IDS,
  type ArkEssentialField,
} from "@shared/arkSettings/essentials";
import type { SelectOption } from "../../../../../components/config/types";

/** Champ hors catalogue (`nexum:<champ>`) ou réglage du catalogue. */
export type EssentialEntry = ArkEssentialField | { catalog: string };

// Cartes présentes dans les fichiers du serveur (index des .pak, build
// 26749470). Les valeurs restent les noms bruts de la ligne de commande.
// Une carte moddée se tape (ComboInput) ; ARK_MAP_NAME la valide côté main.
const MAPS = [
  "TheIsland_WP",
  "TheCenter_WP",
  "ScorchedEarth_WP",
  "Aberration_WP",
  "Extinction_WP",
  "Ragnarok_WP",
  "Valguero_WP",
  "LostColony_WP",
  "Astraeos_WP",
  "Genesis_WP",
];
export const MAP_OPTIONS: SelectOption[] = MAPS.map((map) => ({
  value: map,
  labelKey: `arkConfig.maps.${map}`,
}));

// Sections de l'onglet Essentiels (le cluster a sa propre carte). Nom,
// mots de passe, PvE et RCON : GameUserSettings.ini ; le reste : ligne de
// commande.
export const ESSENTIAL_SECTIONS: {
  group: string;
  entries: EssentialEntry[];
}[] = [
  {
    group: "server",
    entries: [
      "SessionName",
      "map",
      "maxPlayers",
      "ServerPVE",
      { catalog: ESSENTIAL_IDS.serverPlatform },
    ],
  },
  {
    group: "access",
    entries: ["ServerPassword", "ServerAdminPassword", "RCONEnabled"],
  },
  { group: "ports", entries: ["port", "queryPort", "rconPort"] },
  {
    group: "creatures",
    entries: [{ catalog: ESSENTIAL_IDS.forceRespawnDinos }],
  },
];

/** Après le cluster : options avancées de la ligne de commande. */
export const ADVANCED_SECTION: { group: string; entries: EssentialEntry[] } = {
  group: "advanced",
  entries: ["battlEye", "saveDirectory", "savedDirSuffix", "customArgs"],
};
