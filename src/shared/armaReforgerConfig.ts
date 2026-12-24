// Règles de config.json d'Arma Reforger, partagées par le main (contrôle
// avant écriture) et la page Config. Le serveur valide le fichier contre un
// schéma JSON et refuse de démarrer à la moindre erreur, clé inconnue
// comprise (« JSON is invalid! ») : bornes et motifs relevés dans ses
// messages, serveur 1.9.0.42.

export const ARMA_REFORGER_LIMITS = {
  nameMaxLength: 100,
  maxPlayers: { min: 1, max: 128 },
  serverMaxViewDistance: { min: 500, max: 12000 },
  networkViewDistance: { min: 500, max: 5000 },
  maxAdmins: 20,
  // 0 passe dans les guides mais pas dans le schéma : « pas de minimum »
  // s'obtient en retirant la clé.
  serverMinGrassDistance: { min: 50, max: 150 },
  /** Minutes. */
  autoSaveInterval: { min: 0, max: 60 },
  hiveId: { min: 0, max: 16383 },
  /** Secondes. */
  slotReservationTimeout: { min: 5, max: 300 },
  joinQueueMaxSize: { min: 0, max: 50 },
};

/** `{16 chiffres hexadécimaux en majuscules}chemin.conf`. */
export const ARMA_REFORGER_SCENARIO_PATTERN =
  /^\{[0-9A-F]{16}\}[a-zA-Z0-9_./ -]+$/;

/** IdentityId (UUID en minuscules) ou SteamID (17 chiffres). */
export const ARMA_REFORGER_ADMIN_PATTERN =
  /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9]{17})$/;

/** Vide (détection automatique), `local` ou une IPv4. */
export const ARMA_REFORGER_PUBLIC_ADDRESS_PATTERN =
  /^(local|[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})?$/;

/** IPv4 d'écoute. ⚠️ Plus strict que le schéma : avec 999.1.1.1, le serveur
 * démarre sur 127.0.0.1 sans rien dire et personne ne peut le rejoindre. */
export const ARMA_REFORGER_IPV4_PATTERN =
  /^((25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])(\.(?!$)|$)){4}$/;

/** Valeurs de `supportedPlatforms`. */
export const ARMA_REFORGER_PLATFORMS = [
  "PLATFORM_PC",
  "PLATFORM_XBL",
  "PLATFORM_PSN",
];

/** Mots de passe du serveur et admin : pas d'espace. */
export const ARMA_REFORGER_PASSWORD_PATTERN = /^[^ ]*$/;

// Scénarios officiels, relevés avec `-listScenarios` (« Official scenarios
// (37 entries) » dans console.log), dans l'ordre et sous le nom que donne le
// jeu (noms propres, pas traduits). Un scénario de mod se saisit par son ID.

export interface ArmaReforgerScenario {
  id: string;
  name: string;
}

export const ARMA_REFORGER_SCENARIOS: ArmaReforgerScenario[] = [
  ["{ECC61978EDCC2B5A}Missions/23_Campaign.conf", "Conflict - Everon"],
  ["{002AF7323E0129AF}Missions/Tutorial.conf", "Training"],
  ["{59AD59368755F41A}Missions/21_GM_Eden.conf", "Game Master - Everon"],
  ["{2BBBE828037C6F4B}Missions/22_GM_Arland.conf", "Game Master - Arland"],
  ["{F45C6C15D31252E6}Missions/27_GM_Cain.conf", "Game Master - Kolguyev"],
  [
    "{C700DB41F0C546E1}Missions/23_Campaign_NorthCentral.conf",
    "Conflict - Northern Everon",
  ],
  [
    "{28802845ADA64D52}Missions/23_Campaign_SWCoast.conf",
    "Conflict - Southern Everon",
  ],
  [
    "{94992A3D7CE4FF8A}Missions/23_Campaign_Western.conf",
    "Conflict - Western Everon",
  ],
  [
    "{FDE33AFE2ED7875B}Missions/23_Campaign_Montignac.conf",
    "Conflict - Montignac",
  ],
  ["{DAA03C6E6099D50F}Missions/24_CombatOps.conf", "Combat Ops - Arland"],
  ["{C41618FD18E9D714}Missions/23_Campaign_Arland.conf", "Conflict - Arland"],
  ["{DFAC5FABD11F2390}Missions/26_CombatOpsEveron.conf", "Combat Ops - Everon"],
  [
    "{3F2E005F43DBD2F8}Missions/CAH_Briars_Coast.conf",
    "Capture & Hold - Briars",
  ],
  [
    "{F1A1BEA67132113E}Missions/CAH_Castle.conf",
    "Capture & Hold - Montfort Castle",
  ],
  [
    "{589945FB9FA7B97D}Missions/CAH_Concrete_Plant.conf",
    "Capture & Hold - Concrete Plant",
  ],
  [
    "{9405201CBD22A30C}Missions/CAH_Factory.conf",
    "Capture & Hold - Almara Factory",
  ],
  [
    "{1CD06B409C6FAE56}Missions/CAH_Forest.conf",
    "Capture & Hold - Simon's Wood",
  ],
  ["{7C491B1FCC0FF0E1}Missions/CAH_LeMoule.conf", "Capture & Hold - Le Moule"],
  [
    "{6EA2E454519E5869}Missions/CAH_Military_Base.conf",
    "Capture & Hold - Camp Blake",
  ],
  ["{2B4183DF23E88249}Missions/CAH_Morton.conf", "Capture & Hold - Morton"],
  ["{C47A1A6245A13B26}Missions/SP01_ReginaV2.conf", "Elimination"],
  ["{0648CDB32D6B02B3}Missions/SP02_AirSupport.conf", "Air Support"],
  [
    "{0220741028718E7F}Missions/23_Campaign_HQC_Everon.conf",
    "Conflict: HQ Commander - Everon",
  ],
  [
    "{68D1240A11492545}Missions/23_Campaign_HQC_Arland.conf",
    "Conflict: HQ Commander - Arland",
  ],
  [
    "{BB5345C22DD2B655}Missions/23_Campaign_HQC_Cain.conf",
    "Conflict: HQ Commander - Kolguyev",
  ],
  [
    "{10B8582BAD9F7040}Missions/Scenario01_Intro.conf",
    "Omega 01: Over The Hills And Far Away",
  ],
  ["{1D76AF6DC4DF0577}Missions/Scenario02_Steal.conf", "Omega 02: Radio Check"],
  [
    "{D1647575BCEA5A05}Missions/Scenario03_Villa.conf",
    "Omega 03: Light In The Dark",
  ],
  [
    "{6D224A109B973DD8}Missions/Scenario04_Sabotage.conf",
    "Omega 04: Red Silence",
  ],
  ["{FA2AB0181129CB16}Missions/Scenario05_Hill.conf", "Omega 05: Cliffhanger"],
  ["{CB347F2F10065C9C}Missions/CombatOpsCain.conf", "Combat Ops - Kolguyev"],
  [
    "{904C0051711396ED}Missions/RallyAirport.conf",
    "Rally Arland - Airport Run",
  ],
  [
    "{0E0E4D2C2DA6CD7C}Missions/RallyLighthouse.conf",
    "Rally Arland - Lighthouse Race",
  ],
  [
    "{B2C3D4E5F6071829}Missions/RallyCainCoastToCoast.conf",
    "Rally Kolguyev - Coast to Coast",
  ],
  [
    "{4EF2F4E9F7A9C03C}Missions/RallyCainMineralyDescent.conf",
    "Rally Kolguyev - Mineraly Descent",
  ],
  [
    "{ABE206E6DDE54856}Missions/RallyMontford.conf",
    "Rally Everon - Southern Serpentines",
  ],
  [
    "{E2E68042222F8D5D}Missions/RallyNorthernForest.conf",
    "Rally Everon - Northern Forest",
  ],
].map(([id, name]) => ({ id, name }));

/** Scénario d'un nouveau serveur : Conflict - Everon, le mode phare du jeu. */
export const DEFAULT_ARMA_REFORGER_SCENARIO = ARMA_REFORGER_SCENARIOS[0].id;

/** Workshop d'Arma Reforger : fiche d'un mod = `${URL}/${modId}`. */
export const ARMA_REFORGER_WORKSHOP_URL =
  "https://reforger.armaplatform.com/workshop";
