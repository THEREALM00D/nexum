import { MANAGED_GUS_KEYS } from "../config/listKeys";

// Clés de [ServerSettings] propres à un serveur, jamais copiées vers un autre.
// Les options `?` de la ligne de lancement y sont recopiées par le jeu au
// démarrage (vérifié) : ports, nom et dossier du monde peuvent s'y trouver.
const OWN_KEYS = [
  ...MANAGED_GUS_KEYS.filter((key) => key !== "ServerPVE"),
  "SpectatorPassword",
  "RCONServerGameLogBuffer",
  "SessionName",
  "Port",
  "QueryPort",
  "MultiHome",
  "MaxPlayers",
  "AltSaveDirectoryName",
];

const OWN = new Set(OWN_KEYS.map((key) => key.toLowerCase()));

/**
 * Vrai pour une clé de [ServerSettings] que chaque serveur garde. Signe de
 * tête ignoré : `#ServerAdminPassword=…` (ligne désactivée à la main) est lu
 * comme une entrée et copierait le mot de passe.
 */
export const isOwnKey = (key: string): boolean =>
  OWN.has(key.replace(/^[^A-Za-z]+/, "").toLowerCase());

/** Sections propres à un serveur, que leur nom ferait prendre pour un mod. */
export const isOwnSection = (section: string): boolean =>
  section.trim().toLowerCase() === "multihome";
