import type {
  ArmaReforgerConfigView,
  ArmaReforgerSettings,
} from "../../../shared/types";
import {
  ARMA_REFORGER_ADMIN_PATTERN,
  ARMA_REFORGER_IPV4_PATTERN,
  ARMA_REFORGER_LIMITS as LIMITS,
  ARMA_REFORGER_PASSWORD_PATTERN,
  ARMA_REFORGER_PLATFORMS,
  ARMA_REFORGER_PUBLIC_ADDRESS_PATTERN,
  ARMA_REFORGER_SCENARIO_PATTERN,
} from "../../../shared/armaReforgerConfig";
import { appError } from "../../utils/appError";
import { DEFAULT_SETTINGS } from "./defaults";
import { OPTIONAL_SETTINGS } from "./optionalSettings";

const validPort = (port: number) =>
  Number.isInteger(port) && port >= 1 && port <= 65535;

const inRange = (value: number, range: { min: number; max: number }) =>
  Number.isInteger(value) && value >= range.min && value <= range.max;

const text = (value: unknown) => String(value ?? "").trim();

/** Vue à plat de la page Config : admins un par ligne, plateformes en « a,b ». */
export function settingsToView(
  settings: ArmaReforgerSettings,
): ArmaReforgerConfigView {
  return {
    ...settings,
    admins: settings.admins.join("\n"),
    supportedPlatforms: settings.supportedPlatforms.join(","),
  };
}

/**
 * Réglages reçus de la page Config, nettoyés : espaces retirés, nombres,
 * admins séparés par lignes, espaces ou virgules, sans doublon.
 */
export function settingsFromView(
  view: ArmaReforgerConfigView,
): ArmaReforgerSettings {
  const number = (key: keyof ArmaReforgerSettings) => Number(view[key]);
  const flag = (key: keyof ArmaReforgerSettings) =>
    typeof view[key] === "boolean"
      ? (view[key] as boolean)
      : (DEFAULT_SETTINGS[key] as boolean);
  return {
    name: text(view.name),
    password: String(view.password ?? ""),
    passwordAdmin: String(view.passwordAdmin ?? ""),
    admins: [
      ...new Set(
        text(view.admins)
          .split(/[\s,;]+/)
          .filter(Boolean),
      ),
    ],
    scenarioId: text(view.scenarioId),
    maxPlayers: number("maxPlayers"),
    visible: flag("visible"),
    crossPlatform: flag("crossPlatform"),
    bindPort: number("bindPort"),
    publicAddress: text(view.publicAddress),
    publicPort: number("publicPort"),
    a2sPort: number("a2sPort"),
    serverMaxViewDistance: number("serverMaxViewDistance"),
    networkViewDistance: number("networkViewDistance"),
    disableThirdPerson: flag("disableThirdPerson"),
    battlEye: flag("battlEye"),
    VONCanTransmitCrossFaction: flag("VONCanTransmitCrossFaction"),
    bindAddress: text(view.bindAddress),
    // Le schéma refuse une adresse de requête vide.
    a2sAddress: text(view.a2sAddress) || DEFAULT_SETTINGS.a2sAddress,
    supportedPlatforms: text(view.supportedPlatforms)
      .split(",")
      .filter(Boolean),
    modsRequiredByDefault: flag("modsRequiredByDefault"),
    serverMinGrassDistance: number("serverMinGrassDistance"),
    fastValidation: flag("fastValidation"),
    VONDisableUI: flag("VONDisableUI"),
    VONDisableDirectSpeechUI: flag("VONDisableDirectSpeechUI"),
    autoSaveInterval: number("autoSaveInterval"),
    hiveId: number("hiveId"),
    aiLimit: number("aiLimit"),
    disableAI: flag("disableAI"),
    playerSaveTime: number("playerSaveTime"),
    slotReservationTimeout: number("slotReservationTimeout"),
    joinQueueMaxSize: number("joinQueueMaxSize"),
    lobbyPlayerSynchronise: flag("lobbyPlayerSynchronise"),
    disableServerShutdown: flag("disableServerShutdown"),
    disableCrashReporter: flag("disableCrashReporter"),
    disableNavmeshStreaming: flag("disableNavmeshStreaming"),
  };
}

/**
 * Mêmes règles que le schéma du serveur (voir `armaReforgerConfig.ts`) :
 * une valeur qu'il refuse l'empêche de démarrer, mieux vaut ne pas l'écrire.
 * Message d'erreur codé, ou null.
 */
export function validationError(settings: ArmaReforgerSettings): string | null {
  const { name, admins } = settings;
  if (!name || name.length > LIMITS.nameMaxLength) {
    return appError("ARMA_REFORGER_NAME_INVALID", {
      max: LIMITS.nameMaxLength,
    });
  }
  if (!ARMA_REFORGER_SCENARIO_PATTERN.test(settings.scenarioId)) {
    return appError("ARMA_REFORGER_SCENARIO_INVALID");
  }
  if (!inRange(settings.maxPlayers, LIMITS.maxPlayers)) {
    return appError("ARMA_REFORGER_PLAYERS_INVALID", {
      max: LIMITS.maxPlayers.max,
    });
  }
  const ports = [settings.bindPort, settings.publicPort, settings.a2sPort];
  if (!ports.every(validPort)) return appError("PORT_INVALID");
  if (!ARMA_REFORGER_PUBLIC_ADDRESS_PATTERN.test(settings.publicAddress)) {
    return appError("ARMA_REFORGER_ADDRESS_INVALID");
  }
  if (!ARMA_REFORGER_PASSWORD_PATTERN.test(settings.password)) {
    return appError("ARMA_REFORGER_PASSWORD_INVALID");
  }
  if (!ARMA_REFORGER_PASSWORD_PATTERN.test(settings.passwordAdmin)) {
    return appError("ARMA_REFORGER_ADMIN_PASSWORD_INVALID");
  }
  const badAdmin = admins.find(
    (admin) => !ARMA_REFORGER_ADMIN_PATTERN.test(admin),
  );
  if (badAdmin !== undefined) {
    return appError("ARMA_REFORGER_ADMIN_INVALID", { value: badAdmin });
  }
  if (admins.length > LIMITS.maxAdmins) {
    return appError("ARMA_REFORGER_TOO_MANY_ADMINS", {
      max: LIMITS.maxAdmins,
    });
  }
  for (const key of ["serverMaxViewDistance", "networkViewDistance"] as const) {
    if (!inRange(settings[key], LIMITS[key])) {
      return appError("ARMA_REFORGER_VIEW_DISTANCE_INVALID", LIMITS[key]);
    }
  }
  return optionalSettingsError(settings);
}

function optionalSettingsError(settings: ArmaReforgerSettings): string | null {
  for (const {
    key,
    path,
    type,
    range,
    removeWhenDefault,
  } of OPTIONAL_SETTINGS) {
    const value = settings[key];
    if (typeof value !== "number") continue;
    if (removeWhenDefault && value === DEFAULT_SETTINGS[key]) continue;
    const name = path.join(".");
    if (type === "integer" ? !Number.isInteger(value) : !Number.isFinite(value))
      return appError("ARMA_REFORGER_TYPE_INVALID", { key: name, type });
    if (range && (value < range.min || value > range.max))
      return appError("ARMA_REFORGER_RANGE_INVALID", { key: name, ...range });
  }
  const { bindAddress, a2sAddress, supportedPlatforms } = settings;
  // Écoute du jeu vide = toutes les adresses ; celle des requêtes, jamais.
  const addresses = bindAddress ? [bindAddress, a2sAddress] : [a2sAddress];
  const badAddress = addresses.find(
    (address) => !ARMA_REFORGER_IPV4_PATTERN.test(address),
  );
  if (badAddress !== undefined)
    return appError("ARMA_REFORGER_BIND_ADDRESS_INVALID", {
      value: badAddress,
    });
  const knownPlatforms =
    new Set(supportedPlatforms).size === supportedPlatforms.length &&
    supportedPlatforms.every((platform) =>
      ARMA_REFORGER_PLATFORMS.includes(platform),
    );
  if (!knownPlatforms) return appError("ARMA_REFORGER_PLATFORMS_UNKNOWN");
  // Deux plateformes sans crossplay : « Community hosted servers must support
  // either a single platform or all platforms! », le serveur s'arrête.
  return !settings.crossPlatform && supportedPlatforms.length === 2
    ? appError("ARMA_REFORGER_PLATFORMS_INVALID")
    : null;
}
