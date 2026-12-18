import type { LogNoiseRules } from "../../logs/logNoise";

/**
 * console.log d'Arma Reforger (vérifié sur le serveur 1.9.0.42) : ~280
 * lignes au démarrage, dont une vingtaine utiles (config lue, scénario,
 * port, « Entered online game state. »), puis presque rien serveur au repos.
 * Le moteur (Enfusion) préfixe chaque ligne par son module : on masque les
 * modules purement techniques et les avertissements de scripts du jeu.
 * Masqué à l'écran seulement, le fichier de session et l'export restent bruts.
 */
export const ARMA_REFORGER_LOG_NOISE: LogNoiseRules = {
  lines: [
    // Chargement du moteur, du terrain et des entités (lignes d'info)
    /^\s*(ENGINE|RENDER|PROFILING|WORLD|TERRAIN|GUI|RESOURCES)\s+: /,
    // Création des entités, erreurs de prefabs du jeu lui-même comprises
    /^\s*ENTITY\s+(\(E\))?: /,
    /^\s*RESOURCES \(E\): (Failed to load ''|Wrong GUID\/name for resource)/,
    // Compilation des scripts et leurs avertissements (« is obsolete »)
    /^\s*SCRIPT\s+: (SCRIPT\s+: |Module: )/,
    /^\s*SCRIPT\s+\(W\): @"scripts\//,
    /^\s*INIT\s+: INIT\s+: Loading StringTable/,
    // Liste des joueurs demandée par Nexum toutes les 30 s (5 lignes)
    /^\s*BACKEND\s+: \[RCON\] 127\.0\.0\.1:\d+ Authorized as Client /,
    /^\s*BACKEND\s+: \[RCON\] (\[CLIENT: \d+\] Received|Process) (Game |Protocol )?Command: (#players|@logout)\s*$/,
    /^\s*BACKEND\s+: \[RCON\] Client \d+ logged out!/,
  ],
  blocks: [
    // Fuites de ressources listées à l'arrêt : une ligne par ressource
    {
      start: /^\s*RESOURCES \(E\): ==== Resource leaks ====/,
      body: /^\s*RESOURCES \(E\): \S+\s+\d+$/,
      maxLines: 200,
    },
  ],
  // stderr n'est pas affiché (recopié dans console.log, `stderrInLogFile`).
  benignStderr: [],
};
