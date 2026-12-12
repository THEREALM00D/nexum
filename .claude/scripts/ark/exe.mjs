// Noms de réglages et d'options lus dans ArkAscendedServer.exe (lecture seule).
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const exePathOf = (serverPath) =>
  join(serverPath, "ShooterGame", "Binaries", "Win64", "ArkAscendedServer.exe");

// Les textes de l'exe sont en ASCII ou en UTF-16, et une chaîne UTF-16 peut
// commencer sur un octet impair : lue aux deux alignements.
function decodeExe(serverPath) {
  const exe = readFileSync(exePathOf(serverPath));
  return {
    ascii: exe.toString("latin1"),
    utf16: [exe, exe.subarray(1)].map((bytes) => bytes.toString("utf16le")),
  };
}

/** Clés introuvables dans l'exe (casse ignorée, comme le jeu). */
export function findMissingKeys(serverPath, keys) {
  const { ascii, utf16 } = decodeExe(serverPath);
  const texts = [ascii, ...utf16].map((text) => text.toLowerCase());
  return keys.filter(
    (key) => !texts.some((text) => text.includes(key.toLowerCase())),
  );
}

// Moins que ça : fichier tronqué ou format changé (un vrai exe en a ~65 000
// en UTF-16 et ~90 000 en ASCII).
const MIN_IDENTIFIERS = 10_000;

/** `-Option=` → `option` : la forme sous laquelle deux noms se comparent. */
export const bareName = (name) =>
  name.replace(/^[?-]/, "").replace(/=$/, "").toLowerCase();

/**
 * Identifiants de l'exe, **dans l'ordre du fichier** : deux réglages lus par
 * le même code y sont voisins. `text` : UTF-16, les textes que le jeu compare
 * (clés d'INI, options) ; `code` : ASCII, les noms C++ (dont les clés de
 * Game.ini). Une liste par alignement. `variant` : autre lecture du même nom.
 */
export function readExeIdentifiers(serverPath) {
  const { ascii, utf16 } = decodeExe(serverPath);
  const text = utf16.map((decoded) => {
    const found = [];
    for (const { 0: match, index } of decoded.matchAll(
      /(?<![\x20-\x7e])[?-]?[A-Za-z_]\w{4,63}=?(?=\0)/g,
    )) {
      // Sans zéro devant, le 1er caractère peut être la fin d'un texte ASCII
      // collé à celui-ci (« …s\0 » + « Calculate ») : il ferait un faux
      // nouveau nom dès que les textes changent de place.
      if (index === 0 || decoded[index - 1] === "\0") {
        found.push({ name: match });
      } else if (/^[a-z\d][A-Z]/.test(match)) {
        found.push({ name: match.slice(1), variant: match });
      } else {
        found.push({ name: match, variant: match.slice(1) });
      }
    }
    return found;
  });
  const code = [
    ...ascii.matchAll(/(?<![\x20-\x7e])[A-Za-z_]\w{4,63}(?=\0)/g),
  ].map(([name]) => ({ name }));
  if (text.flat().length < MIN_IDENTIFIERS || code.length < MIN_IDENTIFIERS)
    throw new Error("Trop peu de textes lus dans ArkAscendedServer.exe");
  return { text, code: [code] };
}

/** Noms sous toutes leurs lectures, pour l'état gardé entre deux versions. */
export const allBareNames = ({ text, code }) => [
  ...new Set(
    [...text, ...code]
      .flat()
      .flatMap(({ name, variant }) => (variant ? [name, variant] : [name]))
      .map(bareName),
  ),
];

const NEIGHBOURS = 10;

/**
 * Noms absents de `previousNames`, séparés selon leurs voisins : `near` = au
 * moins `minKnown` réglages de `knownNames` parmi les 10 noms d'avant et les
 * 10 d'après, ou forme d'option (`-Option=`). Sans ce tri, une grosse mise à
 * jour donne ~2 000 noms, presque tous du code interne.
 */
export function findNewNames(sequences, previousNames, knownNames, minKnown) {
  const near = new Set();
  const others = new Set();
  for (const sequence of sequences) {
    const isKnown = sequence.map(({ name }) => knownNames.has(bareName(name)));
    sequence.forEach(({ name, variant }, index) => {
      if (isKnown[index] || previousNames.has(bareName(name))) return;
      if (variant && previousNames.has(bareName(variant))) return;
      const knownCount = isKnown
        .slice(Math.max(0, index - NEIGHBOURS), index + NEIGHBOURS + 1)
        .filter(Boolean).length;
      const isOption = /^[?-]|=$/.test(name);
      (knownCount >= minKnown || isOption ? near : others).add(name);
    });
  }
  return {
    near: [...near].sort(),
    others: [...others].filter((name) => !near.has(name)).sort(),
  };
}
