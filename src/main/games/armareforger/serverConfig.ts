import { readdirSync, statSync } from "fs";
import { join } from "path";
import type { ArmaReforgerLaunchConfig } from "../../../shared/types";
import type { GamePort } from "../ports";
import { launchArgumentTokens } from "../../../shared/launchArguments";
import { asJsonObject } from "../../utils/jsonConfigFile";
import {
  DEFAULT_SETTINGS,
  configJsonPath,
  readConfigJson,
  readSettings,
} from "./configJson";

/** Dossier passé par `-profile` : logs, sauvegardes, mods téléchargés. */
export const PROFILE_DIR = "profile";

/** Réglages du fichier, valeurs par défaut s'il est illisible (pas d'exception ici). */
function safeSettings(serverPath: string) {
  try {
    return readSettings(serverPath);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Port RCON s'il est configuré (bloc `rcon` géré à la main), sinon null. */
function rconPort(serverPath: string): number | null {
  try {
    const rcon = asJsonObject(readConfigJson(serverPath)?.data.rcon);
    const port = Number(rcon.port);
    return Number.isInteger(port) && port > 0 ? port : null;
  } catch {
    return null;
  }
}

/**
 * console.log de la session en cours : le serveur crée un dossier
 * `logs_<AAAA-MM-JJ_HH-mm-ss>` à chaque démarrage (le dernier créé).
 */
function latestConsoleLog(serverPath: string): string | null {
  const logsDir = join(serverPath, PROFILE_DIR, "logs");
  try {
    // Date de création, pas le nom : il suit l'heure locale, qui recule au
    // passage à l'heure d'hiver.
    const sessions = readdirSync(logsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name.startsWith("logs_"))
      .map((entry) => join(logsDir, entry.name))
      .map((folder) => ({ folder, created: statSync(folder).birthtimeMs }))
      .sort((first, second) => first.created - second.created);
    const latest = sessions.at(-1);
    return latest ? join(latest.folder, "console.log") : null;
  } catch {
    return null;
  }
}

export const armaReforgerServerConfig = {
  // Un seul processus, sa propre console. Le client du jeu s'appelle
  // ArmaReforgerSteam.exe : préfixe `armareforgerserver` pour l'adoption.
  exeName: "ArmaReforgerServer.exe",

  // Partie en cours : <profil>\profile\.save\game\<scénario>\playthroughNNN\,
  // reprise d'elle-même au démarrage (« [PERSISTENCE] Session restored. »).
  getSavePath(serverPath: string): string {
    return join(serverPath, PROFILE_DIR, "profile", ".save", "game");
  },

  // Toute la config est dans config.json. Fichier et profil dans le dossier
  // du serveur : tout ce qui le concerne reste au même endroit.
  buildArgs(serverPath: string, config: ArmaReforgerLaunchConfig): string[] {
    return [
      "-config",
      configJsonPath(serverPath),
      "-profile",
      join(serverPath, PROFILE_DIR),
      ...launchArgumentTokens("armareforger", config.launchArguments),
    ];
  },

  // stdout ne reçoit qu'une partie du log (les avertissements vont sur
  // stderr, et la sortie redirigée est mise en tampon) : console.log est
  // complet.
  getLogFile(serverPath: string): () => string | null {
    return () => latestConsoleLog(serverPath);
  },

  getStopConfig() {
    // Vérifié : CTRL+Pause → « [PERSISTENCE] Save (SHUTDOWN) » puis
    // « Save completed successfully », fin en ~4 s.
    return {
      restApiEnabled: false,
      restApiPort: 0,
      adminPassword: "",
      shutdownWaittime: 0,
      shutdownMessage: "",
      gracefulSignal: "ctrlBreak" as const,
    };
  },

  // Vérifié (Get-NetUDPEndpoint) : jeu en UDP (bindPort) et A2S en UDP ;
  // RCON en UDP seulement si le bloc `rcon` existe. Seul le port du jeu
  // est nécessaire pour rejoindre.
  getPorts(serverPath: string): GamePort[] {
    const settings = safeSettings(serverPath);
    const ports: GamePort[] = [
      {
        port: settings.bindPort,
        protocol: "UDP",
        label: "game",
        forward: true,
      },
      {
        port: settings.a2sPort,
        protocol: "UDP",
        label: "query",
        forward: false,
      },
    ];
    const rcon = rconPort(serverPath);
    if (rcon) {
      ports.push({
        port: rcon,
        protocol: "UDP",
        label: "rcon",
        forward: false,
      });
    }
    return ports;
  },
};
