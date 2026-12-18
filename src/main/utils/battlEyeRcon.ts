import { createSocket } from "dgram";
import { crc32 } from "zlib";
import { AppError } from "./appError";

// Protocole RCON de BattlEye, en UDP
// (https://www.battleye.com/downloads/BERConProtocol.txt), utilisé par Arma
// Reforger. Paquet : « BE », CRC32 de la suite (LE), 0xFF, type, contenu.
const PACKET_LOGIN = 0;
const PACKET_COMMAND = 1;
const PACKET_SERVER_MESSAGE = 2;
const PAYLOAD_OFFSET = 7;
const DEFAULT_TIMEOUT_MS = 8000;
// UDP : un paquet resté sans réponse est renvoyé.
const RESEND_INTERVAL_MS = 1000;
// Une fois la réponse reconnue, attente d'une suite éventuelle.
const MORE_MESSAGES_WAIT_MS = 300;

export interface BattlEyeRconRequest {
  address: string;
  port: number;
  password: string;
  command: string;
  /** Commande envoyée avant de fermer, sans attendre de réponse. */
  logoutCommand: string;
  /** Vrai dès que les messages reçus contiennent la réponse attendue. */
  isAnswer: (messages: string[]) => boolean;
  timeoutMs?: number;
}

function encodePacket(type: number, ...content: (number | string)[]): Buffer {
  const payload = Buffer.concat([
    Buffer.from([0xff, type]),
    ...content.map((part) =>
      typeof part === "string"
        ? Buffer.from(part, "utf8")
        : Buffer.from([part]),
    ),
  ]);
  const header = Buffer.alloc(6);
  header.write("BE", "ascii");
  header.writeUInt32LE(crc32(payload), 2);
  return Buffer.concat([header, payload]);
}

/** Type et contenu d'un paquet, null s'il est étranger ou abîmé. */
function decodePacket(
  packet: Buffer,
): { type: number; content: Buffer } | null {
  if (packet.length <= PAYLOAD_OFFSET) return null;
  if (packet.toString("ascii", 0, 2) !== "BE") return null;
  if (packet.readUInt32LE(2) !== crc32(packet.subarray(6))) return null;
  return {
    type: packet[PAYLOAD_OFFSET],
    content: packet.subarray(PAYLOAD_OFFSET + 1),
  };
}

/**
 * Envoie une commande et renvoie les messages du serveur, dans leur ordre
 * d'envoi. ⚠️ Arma Reforger répond à la commande par un paquet vide, puis
 * écrit le résultat dans des messages de serveur (vérifié, jusqu'à 0,6 s plus
 * tard) : d'où `isAnswer` au lieu de la réponse prévue par le protocole.
 */
export function runBattlEyeCommand({
  address,
  port,
  password,
  command,
  logoutCommand,
  isAnswer,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}: BattlEyeRconRequest): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const socket = createSocket("udp4");
    // Par numéro : un message renvoyé par le serveur ne compte qu'une fois.
    const messages = new Map<number, string>();
    let loggedIn = false;
    let settled = false;
    let unanswered: Buffer | null = null;
    let quietTimer: NodeJS.Timeout | null = null;

    const send = (packet: Buffer) => socket.send(packet);
    const sendUntilAnswered = (packet: Buffer) => {
      unanswered = packet;
      send(packet);
    };
    const resendTimer = setInterval(() => {
      if (unanswered) send(unanswered);
    }, RESEND_INTERVAL_MS);

    const finish = (error: Error | null) => {
      if (settled) return;
      settled = true;
      clearInterval(resendTimer);
      clearTimeout(timeoutTimer);
      if (quietTimer) clearTimeout(quietTimer);
      const close = () => socket.close();
      // Sans déconnexion, le serveur garde la place du client 45 s.
      if (loggedIn) {
        socket.send(encodePacket(PACKET_COMMAND, 1, logoutCommand), close);
      } else close();
      if (error) reject(error);
      else {
        const inOrder = [...messages].sort(
          ([first], [second]) => first - second,
        );
        resolve(inOrder.map(([, text]) => text));
      }
    };

    const hasAnswer = () => isAnswer([...messages.values()]);
    const timeoutTimer = setTimeout(() => {
      // Réponse reçue, mais le serveur n'a pas cessé d'écrire depuis.
      if (hasAnswer()) finish(null);
      else if (loggedIn) finish(new AppError("RCON_TIMEOUT"));
      // Muet dès la connexion : RCON fermé ou serveur pas encore prêt.
      else finish(new AppError("RCON_UNREACHABLE", { port }));
    }, timeoutMs);

    const receiveMessage = (content: Buffer) => {
      const sequence = content[0];
      send(encodePacket(PACKET_SERVER_MESSAGE, sequence));
      messages.set(sequence, content.toString("utf8", 1));
      if (!hasAnswer()) return;
      if (quietTimer) clearTimeout(quietTimer);
      quietTimer = setTimeout(() => finish(null), MORE_MESSAGES_WAIT_MS);
    };

    socket.on("error", () =>
      finish(new AppError("RCON_UNREACHABLE", { port })),
    );
    socket.on("message", (data) => {
      const packet = decodePacket(data);
      if (!packet || settled) return;
      if (packet.type === PACKET_LOGIN && !loggedIn) {
        if (packet.content[0] !== 1) {
          finish(new AppError("RCON_AUTH_FAILED"));
          return;
        }
        loggedIn = true;
        sendUntilAnswered(encodePacket(PACKET_COMMAND, 0, command));
      } else if (packet.type === PACKET_COMMAND) {
        unanswered = null;
      } else if (packet.type === PACKET_SERVER_MESSAGE) {
        receiveMessage(packet.content);
      }
    });
    // `connect` : n'accepte que les paquets de ce serveur. ⚠️ Pas de callback
    // à `connect()` : Node l'appelle aussi en cas d'échec (réseau coupé), et
    // `send` lèverait alors une exception hors de la promesse.
    socket.once("connect", () =>
      sendUntilAnswered(encodePacket(PACKET_LOGIN, password)),
    );
    socket.connect(port, address);
  });
}
