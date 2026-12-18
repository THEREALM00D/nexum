import type {
  ArmaReforgerLaunchConfig,
  AstroneerLaunchConfig,
  BackupConfig,
  DragonwildsLaunchConfig,
  EnshroudedLaunchConfig,
  LaunchArgsConfig,
} from "../../shared/types";
import { EMPTY_LAUNCH_ARGUMENTS } from "../../shared/launchArguments";

// Valeurs par défaut de la config d'un serveur (hors Valheim, ARK et
// redémarrage, qui ont leurs propres fichiers).
export const DEFAULT_LAUNCH_ARGS: LaunchArgsConfig = {
  launchArguments: EMPTY_LAUNCH_ARGUMENTS,
};

export const DEFAULT_ASTRONEER_CONFIG: AstroneerLaunchConfig = {
  launchArguments: EMPTY_LAUNCH_ARGUMENTS,
};

export const DEFAULT_DRAGONWILDS_CONFIG: DragonwildsLaunchConfig = {
  port: 7777,
  beaconPort: 8888,
  adminPassword: "",
  launchArguments: EMPTY_LAUNCH_ARGUMENTS,
};

export const DEFAULT_ENSHROUDED_CONFIG: EnshroudedLaunchConfig = {
  launchArguments: EMPTY_LAUNCH_ARGUMENTS,
};

// `-maxFPS 60` coché : valeur conseillée par Bohemia, sans limite le
// serveur calcule autant d'images que le processeur le permet.
export const DEFAULT_ARMA_REFORGER_CONFIG: ArmaReforgerLaunchConfig = {
  launchArguments: { known: { maxFPS: "60" }, custom: [] },
  disabledMods: [],
  modScenarios: {},
};

export const DEFAULT_BACKUP: BackupConfig = {
  backupDir: "",
  backupKeep: 10,
  backupIntervalMinutes: 0,
  backupBeforeUpdate: true,
};
