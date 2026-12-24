import type { ArmaReforgerSettings } from "../../../shared/types";
import { DEFAULT_ARMA_REFORGER_SCENARIO } from "../../../shared/armaReforgerConfig";

// Le serveur ne crée pas son config.json : Nexum l'écrit avec ces valeurs
// (défauts du jeu, vérifiés : « JSON is Valid » au démarrage). ⚠️ Aucune
// clé hors du schéma du jeu : une clé inconnue l'empêche de démarrer.

export const DEFAULT_SETTINGS: ArmaReforgerSettings = {
  name: "Arma Reforger Server",
  password: "",
  passwordAdmin: "",
  admins: [],
  scenarioId: DEFAULT_ARMA_REFORGER_SCENARIO,
  maxPlayers: 64,
  visible: true,
  crossPlatform: false,
  bindPort: 2001,
  publicAddress: "",
  publicPort: 2001,
  a2sPort: 17777,
  serverMaxViewDistance: 1600,
  networkViewDistance: 1500,
  disableThirdPerson: false,
  battlEye: true,
  VONCanTransmitCrossFaction: false,
  bindAddress: "",
  a2sAddress: "0.0.0.0",
  supportedPlatforms: [],
  modsRequiredByDefault: true,
  serverMinGrassDistance: 0,
  fastValidation: true,
  VONDisableUI: false,
  VONDisableDirectSpeechUI: false,
  autoSaveInterval: 10,
  hiveId: 0,
  aiLimit: -1,
  disableAI: false,
  playerSaveTime: 120,
  slotReservationTimeout: 60,
  joinQueueMaxSize: 0,
  lobbyPlayerSynchronise: true,
  disableServerShutdown: false,
  disableCrashReporter: false,
  disableNavmeshStreaming: false,
};

/** Fichier complet écrit quand il n'existe pas (ordre des clés du modèle BI). */
export function defaultConfigJson(): Record<string, unknown> {
  const settings = DEFAULT_SETTINGS;
  return {
    bindAddress: settings.bindAddress,
    bindPort: settings.bindPort,
    publicAddress: settings.publicAddress,
    publicPort: settings.publicPort,
    a2s: { address: settings.a2sAddress, port: settings.a2sPort },
    game: {
      name: settings.name,
      password: settings.password,
      passwordAdmin: settings.passwordAdmin,
      admins: settings.admins,
      scenarioId: settings.scenarioId,
      maxPlayers: settings.maxPlayers,
      visible: settings.visible,
      crossPlatform: settings.crossPlatform,
      gameProperties: {
        serverMaxViewDistance: settings.serverMaxViewDistance,
        networkViewDistance: settings.networkViewDistance,
        disableThirdPerson: settings.disableThirdPerson,
        fastValidation: settings.fastValidation,
        battlEye: settings.battlEye,
        VONCanTransmitCrossFaction: settings.VONCanTransmitCrossFaction,
      },
      mods: [],
    },
  };
}
