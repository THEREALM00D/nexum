import { basename, join } from "path";
import type { FirewallNamedRule, GameType } from "../../shared/types";
import { getGameNetworkExe, getGameServerConfig } from "../games/registry";
import { normalizeDir } from "../servers/processMatch";
import { PROCESS_NAME_PREFIXES } from "../servers/ServerManagerRegistry";
import type { FirewallSnapshot, WindowsRule } from "./registryRules";

// À quoi se rapporte une règle de Windows. Fonctions pures.

export type OpenPort = Pick<FirewallNamedRule, "port" | "protocol">;

/** Serveur de Nexum, avec les ports lus dans sa config. */
export interface FirewallServer {
  id: string;
  name: string;
  gameType: GameType;
  path: string;
  ports: OpenPort[];
}

const samePath = (first: string, second: string): boolean =>
  normalizeDir(first) === normalizeDir(second);

const isNetworkExe = (program: string, server: FirewallServer): boolean =>
  samePath(program, join(server.path, getGameNetworkExe(server.gameType)));

/** Programme du serveur : celui qui ouvre les ports, ou son lanceur. */
export const isServerProgram = (
  program: string,
  server: FirewallServer,
): boolean =>
  server.path !== "" &&
  (isNetworkExe(program, server) ||
    samePath(
      program,
      join(server.path, getGameServerConfig(server.gameType).exeName),
    ));

/** Exécutable de serveur de ce jeu, quel que soit son dossier. */
export const isGameProgram = (program: string, gameType: GameType): boolean =>
  basename(program).toLowerCase().startsWith(PROCESS_NAME_PREFIXES[gameType]);

/** La règle nomme ce port (seul, dans une liste ou une plage). */
export const listsPort = (rule: WindowsRule, port: OpenPort): boolean =>
  rule.protocols.includes(port.protocol) &&
  (rule.ports ?? []).some(
    (range) => range.from <= port.port && port.port <= range.to,
  );

/** La règle s'applique au trafic de ce port du serveur. */
const appliesTo = (
  rule: WindowsRule,
  port: OpenPort,
  server: FirewallServer,
): boolean =>
  (rule.program === null || isNetworkExe(rule.program, server)) &&
  (rule.ports === null
    ? rule.protocols.includes(port.protocol)
    : listsPort(rule, port));

/** Valable sur tous les réseaux connectés, pour toutes les adresses. */
export const opens = (
  rule: WindowsRule,
  port: OpenPort,
  server: FirewallServer,
  { activeProfiles }: FirewallSnapshot,
): boolean =>
  rule.action === "allow" &&
  rule.enabled &&
  !rule.addressLimited &&
  (rule.profiles & activeProfiles) === activeProfiles &&
  appliesTo(rule, port, server);

/** Bloque sur au moins un réseau connecté : l'emporte sur toute autorisation. */
export const blocks = (
  rule: WindowsRule,
  port: OpenPort,
  server: FirewallServer,
  { activeProfiles }: FirewallSnapshot,
): boolean =>
  rule.action === "block" &&
  rule.enabled &&
  !rule.addressLimited &&
  (rule.profiles & activeProfiles) !== 0 &&
  appliesTo(rule, port, server);

/** La règle sert aussi à ce serveur (un de ses ports, ou son programme). */
export const concernsServer = (
  rule: WindowsRule,
  server: FirewallServer,
): boolean =>
  rule.program === null
    ? server.ports.some((port) => listsPort(rule, port))
    : isServerProgram(rule.program, server);

/**
 * Règle créée par Nexum : « … Server - … (port) » ouvrant ce seul port (un
 * autre serveur, même d'un autre jeu), ancien nom sans port d'une des règles
 * affichées, ou règle perso.
 */
export function isNexumRule(
  rule: WindowsRule,
  shownRules: FirewallNamedRule[],
  customRules: FirewallNamedRule[],
): boolean {
  if (rule.action !== "allow" || rule.program !== null) return false;
  if (rule.ports?.length !== 1) return false;
  const [{ from, to }] = rule.ports;
  if (from !== to) return false;
  const nameAndPort = / Server - .+ \((\d+)\)$/.exec(rule.name);
  if (nameAndPort && Number(nameAndPort[1]) === from) return true;
  return [
    ...shownRules.map((shown) => ({ ...shown, name: shown.legacyName })),
    ...customRules,
  ].some(
    (own) =>
      own.name === rule.name &&
      own.port === from &&
      rule.protocols.includes(own.protocol),
  );
}
