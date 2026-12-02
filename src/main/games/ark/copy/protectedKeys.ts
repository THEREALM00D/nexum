import { MANAGED_GUS_KEYS } from "../config/listKeys";

// Clés de [ServerSettings] propres à un serveur, jamais copiées vers un autre.
// Les options `?` de la ligne de lancement y sont recopiées par le jeu au
// démarrage (vérifié) : ports, nom et dossier du monde peuvent s'y trouver.
const OWN_KEYS = [
  ...MANAGED_GUS_KEYS.filter((key) => key !== "ServerPVE"),
  "SpectatorPassword",
  "SessionName",
  "Port",
  "QueryPort",
  "MultiHome",
  "MaxPlayers",
  "AltSaveDirectoryName",
];

const OWN = new Set(OWN_KEYS.map((key) => key.toLowerCase()));

/** Vrai pour une clé de [ServerSettings] que chaque serveur garde. */
export const isOwnKey = (key: string): boolean => OWN.has(key.toLowerCase());
