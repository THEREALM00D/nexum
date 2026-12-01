import type { GameType, ServerConfig } from "../../shared/types";

// `-saveddirsuffix=Nom` ou `-saveddirsuffix="Nom"` (forme écrite par
// d'autres outils, acceptée aussi à la reprise d'une ligne).
const SAVED_DIR_SUFFIX = /-saveddirsuffix="?([A-Za-z0-9_]*)/i;

// Processus d'un serveur quand plusieurs serveurs d'un même jeu partagent un
// dossier : ARK, un dossier de données par serveur (`-saveddirsuffix=`), sinon
// l'un adoptait le processus de l'autre. Sous Windows, `systeminformation`
// remplace une ligne illisible par le nom de l'exe : elle compte, comme une
// ligne absente, pour « sans dossier de données » (son chemin, illisible lui
// aussi, n'est accepté que pour un serveur seul de son jeu :
// `findServerProcess`).
const PROCESS_COMMANDS: Partial<
  Record<GameType, (serverConfig: ServerConfig, command: string) => boolean>
> = {
  ark: (serverConfig, command) =>
    (SAVED_DIR_SUFFIX.exec(command)?.[1] ?? "").toLowerCase() ===
    serverConfig.arkConfig.savedDirSuffix.toLowerCase(),
};

/** Vrai si la ligne de commande peut être celle de ce serveur. */
export function matchesGameCommand(
  gameType: GameType,
  serverConfig: ServerConfig,
  command: string | undefined,
): boolean {
  const matches = PROCESS_COMMANDS[gameType];
  return !matches || matches(serverConfig, command ?? "");
}
