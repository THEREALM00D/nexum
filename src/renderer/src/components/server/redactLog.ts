// Masque les données personnelles d'un log avant export (Copier / Enregistrer).
// Beaucoup d'utilisateurs partagent le fichier tel quel : un log Valheim
// contient l'IP publique du serveur plusieurs fois et le SteamID de chaque
// joueur déjà connecté, et les chemins écrits par les jeux et par Nexum donnent
// le nom d'utilisateur Windows. Les marqueurs sont entre crochets plutôt qu'en
// `***`, que Discord interprète comme du gras/italique.

const IPV4 =
  /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g;
// Version du jeu d'Arma Reforger (`1.9.0.42`), écrite comme une IPv4 : gardée
// seulement juste après ces deux textes fixes. Un motif plus large (« version »
// n'importe où) laisserait passer une adresse.
const BEFORE_GAME_VERSION =
  /(?:Creating game instance\(\w+\), version |BattlEye Server: 'Initialized \(v[\d.]+, Arma Reforger )$/;
// Assez long pour ces textes, sans relire tout le log à chaque adresse.
const VERSION_CONTEXT_LENGTH = 120;
// SteamID64 : 17 chiffres commençant par 7656119 (aussi dans `steam_7656…`).
const STEAM_ID = /7656119\d{10}(?!\d)/g;
// Code de connexion crossplay Valheim (`with join code 123456`, `that has join
// code 123456`) et Arma Reforger (`Direct Join Code: 0244767469`).
const JOIN_CODE = /(join code:? )([A-Za-z0-9]+)/gi;
// Identifiants de 32 caractères hexadécimaux : EOS ID des joueurs et du
// propriétaire (Dragonwilds), GUID des mondes et des sessions.
const HEX_ID = /\b[0-9a-f]{32}\b/gi;
// IdentityId d'un joueur d'Arma Reforger (UUID avec tirets), écrit à chaque
// connexion.
const IDENTITY_ID = /\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/gi;
// Dragonwilds écrit le mot de passe du monde en clair
// (`Dedicated Server WorldPassword: x`, `Password[x]`), en base64 dans le
// paramètre `?p=` des demandes de connexion (`Login request: ?p=…` puis
// `Join request: /Game/Maps/…?p=…`, d'où un motif sans préfixe), son
// empreinte et le code de connexion dans les réglages de session.
const DRAGONWILDS_SECRETS: RegExp[] = [
  /(WorldPassword: )(\S+)/g,
  /(\bPassword\[)([^\]]+)/g,
  /(\?p=)([^?\s]+)/g,
  /(\["(?:JoinCode|PasswordHash)"\] written with key\[\w+\] value\[)([^\]]+)/g,
];

// ARK recopie sa ligne de commande dans son log (`Commandline: …`) : un mot
// de passe passé en option `?` (arguments perso) y serait en clair.
const ARK_SECRETS: RegExp[] = [
  /(\?(?:ServerPassword|ServerAdminPassword)=)([^?\s]+)/gi,
];

// Enshrouded écrit le SteamID de son serveur (`Server SteamId: 9029…`, pas
// au format des SteamID64 de joueurs) à chaque démarrage.
const SERVER_STEAM_ID = /(Server SteamId: )(\d+)/g;

// Nom d'utilisateur Windows dans un chemin (`C:\Users\<nom>\…`, `C:/Users/…`,
// `C:\\Users\\…` en JSON, `../../Users/…`). Suivi d'un séparateur, le nom peut
// contenir des espaces ; en fin de chemin, il s'arrête au premier espace.
// Seulement dans un chemin ou une ligne précise (ci-dessous) : un nom de
// compte est souvent un mot courant (« admin », « serveur »), le masquer
// partout rendrait le log illisible.
// Dossiers `Public` et `Default` gardés : ils ne désignent personne.
const WINDOWS_USER =
  /([\\/]Users[\\/]+)(?!(?:Public|Default)(?![^\\/\s"']))(?:[^\\/:*?"<>|\r\n]+(?=[\\/])|[^\\/:*?"'<>|\s,;)\]]+)/gi;
// Lignes fixes qui donnent le nom du compte ou du PC hors de tout chemin :
// Dragonwilds (Unreal) à chaque démarrage, Valheim (Unity, `SymInit`).
const USER_LINE =
  /(LogInit: User: |symOptions: \d+, UserName: ')(.+?)(?='?$)/gm;
const COMPUTER_LINE = /(LogInit: Computer: )(.+)/g;

/**
 * Adresses gardées : boucle locale, « toutes interfaces » et réseaux privés
 * (192.168.x.x, 10.x.x.x, 172.16-31.x.x) n'identifient personne et aident au
 * diagnostic (serveur lié à la bonne interface, test en LAN).
 */
function isHarmlessIp(ip: string): boolean {
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 127 ||
    a === 10 ||
    ip === "0.0.0.0" ||
    (a === 192 && b === 168) ||
    (a === 172 && b >= 16 && b <= 31)
  );
}

/** Version du jeu, jamais un nombre suivi d'un port. */
function isGameVersion(text: string, start: number, end: number): boolean {
  if (/^:\d/.test(text.slice(end, end + 2))) return false;
  const before = text.slice(Math.max(0, start - VERSION_CONTEXT_LENGTH), start);
  return BEFORE_GAME_VERSION.test(before);
}

export function redactLog(text: string): string {
  const masked = text
    .replace(IPV4, (ip, start: number) =>
      isHarmlessIp(ip) || isGameVersion(text, start, start + ip.length)
        ? ip
        : "[IP]",
    )
    .replace(STEAM_ID, "[SteamID]")
    .replace(SERVER_STEAM_ID, "$1[SteamID]")
    .replace(JOIN_CODE, "$1[hidden]")
    .replace(HEX_ID, "[ID]")
    .replace(IDENTITY_ID, "[ID]")
    .replace(WINDOWS_USER, "$1[user]")
    .replace(USER_LINE, "$1[user]")
    .replace(COMPUTER_LINE, "$1[PC]");
  return [...DRAGONWILDS_SECRETS, ...ARK_SECRETS].reduce(
    (out, re) => out.replace(re, "$1[hidden]"),
    masked,
  );
}
