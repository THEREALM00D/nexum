import { runBattlEyeCommand } from "../../utils/battlEyeRcon";
import type { TrackedPlayer } from "../../players/PlayerHistoryTracker";
import type { RconSettings } from "./rcon";

// Réponse de `#players` (vérifiée avec un vrai joueur) :
//   Players on server: [Player#] ; [Player UID] ; [Player Name]
//   1 ; 18d45f54-633e-40e1-9872-b5915956b99f ; Nom du joueur
// Le UID est l'IdentityId du joueur (celui de la liste des admins). Seule la
// 1re ligne sans joueur.
const LIST_HEADER = "Players on server:";
const PLAYER_LINE =
  /^\s*\d+ ; ([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}) ; (.*)$/i;

// Début d'une ligne de joueur, complète ou non.
const PLAYER_LINE_START = /^\s*\d+ ;/;

const hasPlayerList = (messages: string[]) =>
  messages.some((message) => message.startsWith(LIST_HEADER));

/**
 * Une ligne de joueur illisible (liste coupée entre deux messages) lève une
 * erreur : rendre les autres ferait passer ce joueur hors ligne.
 */
export function parsePlayerList(messages: string[]): TrackedPlayer[] {
  return messages.flatMap((message) =>
    message.split(/\r?\n/).flatMap((line) => {
      const match = line.match(PLAYER_LINE);
      if (!match) {
        if (PLAYER_LINE_START.test(line))
          throw new Error("Incomplete player list");
        return [];
      }
      const [, identityId, name] = match;
      return [{ userId: identityId, playerId: identityId, name: name.trim() }];
    }),
  );
}

/**
 * Commandes RCON d'un serveur Arma Reforger. Une connexion par appel, fermée
 * par `@logout` : le suivi des joueurs n'interroge que toutes les 30 s.
 */
export class ArmaReforgerRconClient {
  constructor(private rcon: RconSettings) {}

  async getPlayers(): Promise<{ players: TrackedPlayer[] }> {
    const messages = await runBattlEyeCommand({
      ...this.rcon,
      command: "#players",
      logoutCommand: "@logout",
      isAnswer: hasPlayerList,
    });
    return { players: parsePlayerList(messages) };
  }
}
