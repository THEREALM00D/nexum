import { join } from "path";
import type { AstroneerLaunchConfig } from "../../../shared/types";
import type { GamePort } from "../ports";
import type { AstroConfigParser } from "./AstroConfigParser";
import { launchArgumentTokens } from "../../../shared/launchArguments";

export const astroneerServerConfig = {
  // Lanceur racine documenté ; il spawn AstroServer-Win64-Shipping.exe.
  exeName: "AstroServer.exe",

  // Sauvegardes stockées à l'intérieur du dossier serveur, comme Palworld.
  getSavePath(serverPath: string): string {
    return join(serverPath, "Astro", "Saved", "SaveGames");
  },

  buildArgs(config: AstroneerLaunchConfig): string[] {
    return launchArgumentTokens("astroneer", config.launchArguments);
  },

  getStopConfig() {
    // Astroneer n'a pas d'API d'administration exposée par Nexum
    // (MVP sans RCON) — arrêt toujours brutal, comme Valheim.
    return {
      restApiEnabled: false,
      restApiPort: 0,
      adminPassword: "",
      shutdownWaittime: 0,
      shutdownMessage: "",
    };
  },

  // ConsolePort (RCON) volontairement absent : jamais exposé par Nexum.
  getPorts(serverPath: string, parser: AstroConfigParser): GamePort[] {
    const port = Number(parser.read(serverPath).Port) || 8777;
    return [{ port, protocol: "UDP", label: "game", forward: true }];
  },
};
