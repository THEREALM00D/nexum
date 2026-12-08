import { join } from "path";
import { homedir } from "os";
import type { ValheimLaunchConfig } from "../../../shared/types";
import type { GamePort } from "../ports";
import { launchArgumentTokens } from "../../../shared/launchArguments";

export const valheimServerConfig = {
  exeName: "valheim_server.exe",

  // Le script officiel (start_headless_server.bat) fait `set SteamAppId=892970`
  // avant de lancer le serveur. Sans cette variable ni `steam_appid.txt` dans
  // le dossier (absent de certaines installs faites via la bibliothèque
  // Steam), le serveur s'arrête quelques secondes après le démarrage.
  env: { SteamAppId: "892970" } as Record<string, string>,

  // Dossier des données Valheim (mondes, listes admin/bannis/autorisés) :
  // dossier custom (savedir) ou %LOCALAPPDATA_LOW%/IronGate/Valheim.
  getDataDir(savedir: string): string {
    return (
      savedir || join(homedir(), "AppData", "LocalLow", "IronGate", "Valheim")
    );
  },

  // Valheim stocke ses mondes hors de `serverPath`.
  getSavePath(cfg: ValheimLaunchConfig): string {
    return join(valheimServerConfig.getDataDir(cfg.savedir), "worlds_local");
  },

  buildArgs(config: ValheimLaunchConfig): string[] {
    const args = ["-nographics", "-batchmode"];
    args.push("-name", config.name, "-world", config.world);
    args.push("-port", String(config.port));
    args.push("-public", config.public ? "1" : "0");
    if (config.password) args.push("-password", config.password);
    if (config.savedir) args.push("-savedir", config.savedir);
    if (config.crossplay) args.push("-crossplay");
    if (config.logFile) args.push("-logFile", config.logFile);
    if (config.worldSeed) args.push("-worldseed", config.worldSeed);
    if (config.worldSize) args.push("-worldsize", config.worldSize);
    // -preset DOIT précéder les -modifier individuels : "Setting a preset
    // will overwrite any other previous modifiers. If combined with a
    // preset [individual modifiers] should be set after" (manuel officiel).
    // C'est aussi le seul moyen documenté de forcer un monde déjà créé (avec
    // des modificateurs déjà persistés) à revenir à "Normal" — un
    // -modifier individuel vide/omis ne réinitialise pas ce qui existe déjà.
    if (config.modifierPreset) args.push("-preset", config.modifierPreset);
    if (config.modifiers) {
      const entries: Array<[string, string]> = [
        ["combat", config.modifiers.combat],
        ["deathpenalty", config.modifiers.deathpenalty],
        ["resources", config.modifiers.resources],
        ["raids", config.modifiers.raids],
        ["portals", config.modifiers.portals],
      ];
      for (const [key, val] of entries) {
        if (val) args.push("-modifier", key, val);
      }
    }
    args.push(...launchArgumentTokens("valheim", config.launchArguments));
    return args;
  },

  getStopConfig() {
    return {
      restApiEnabled: false,
      restApiPort: 0,
      adminPassword: "",
      shutdownWaittime: 0,
      shutdownMessage: "",
      // Pas d'API REST : le manuel officiel recommande un CTRL+C plutôt qu'un
      // kill direct (sauvegarde corrompue sinon). ⚠️ Lancé par Nexum, Valheim
      // ignorait le CTRL+C émulé (30 s puis taskkill, monde non sauvegardé ;
      // probablement l'attribut « ignorer CTRL+C » hérité du parent).
      // CTRL+Pause ne peut pas être ignoré ainsi et donne le même arrêt propre
      // (« OnApplicationQuit » → « World save (5/5) done », code 0, ~3 s),
      // vérifié (serveur SteamCMD 896660, build 26266951, novembre 2026).
      gracefulSignal: "ctrlBreak" as const,
    };
  },

  // Jeu, requête Steam (+1) et crossplay (+2) : le guide officiel fait
  // rediriger les trois, crossplay ou non.
  getPorts(cfg: ValheimLaunchConfig): GamePort[] {
    return [
      { port: cfg.port, protocol: "UDP", label: "game", forward: true },
      { port: cfg.port + 1, protocol: "UDP", label: "query", forward: true },
      {
        port: cfg.port + 2,
        protocol: "UDP",
        label: "crossplay",
        forward: true,
      },
    ];
  },
};
