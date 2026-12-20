import type {
  ExistingFirewallRule,
  ExistingFirewallScan,
  FirewallNamedRule,
  FirewallPortState,
  FirewallProfile,
} from "../../shared/types";
import { isProgramMissing } from "./missingProgram";
import {
  PROFILE_BITS,
  type FirewallSnapshot,
  type PortRange,
  type WindowsRule,
} from "./registryRules";
import {
  blocks,
  concernsServer,
  isGameProgram,
  isNexumRule,
  isServerProgram,
  listsPort,
  opens,
  type FirewallServer,
} from "./ruleMatch";

export interface ScanRequest {
  server: FirewallServer;
  /** Tous les serveurs de Nexum, celui-ci compris. */
  servers: FirewallServer[];
  /** Règles standard affichées par la page Réseau. */
  shownRules: FirewallNamedRule[];
  customRules: FirewallNamedRule[];
}

const formatRange = ({ from, to }: PortRange): string =>
  from === to ? String(from) : `${from}-${to}`;

function portState(
  port: FirewallNamedRule,
  { server }: ScanRequest,
  snapshot: FirewallSnapshot,
): FirewallPortState {
  const find = (applies: typeof opens) =>
    snapshot.rules.find((rule) => applies(rule, port, server, snapshot));
  const blocking = find(blocks);
  if (blocking) return { state: "blocked", ruleName: blocking.name };
  const opening = find(opens);
  return opening
    ? { state: "open", ruleName: opening.name }
    : { state: "closed" };
}

function limitedProfiles(
  rule: WindowsRule,
  activeProfiles: number,
): FirewallProfile[] | null {
  if ((rule.profiles & activeProfiles) === activeProfiles) return null;
  return (Object.keys(PROFILE_BITS) as FirewallProfile[]).filter(
    (profile) => rule.profiles & PROFILE_BITS[profile],
  );
}

/** Ligne affichée pour des règles identiques, au protocole près. */
async function toExistingRule(
  group: WindowsRule[],
  { server, servers, shownRules }: ScanRequest,
  snapshot: FirewallSnapshot,
): Promise<ExistingFirewallRule> {
  const [rule] = group;
  const otherServers = servers
    .filter(
      (other) =>
        other.id !== server.id &&
        group.some((member) => concernsServer(member, other)),
    )
    .map((other) => other.name);
  const playerRules = shownRules.filter((shown) => !shown.adminOnly);
  const listsShownPort = group.some((member) =>
    shownRules.some((shown) => listsPort(member, shown)),
  );
  const blocksServer = group.some((member) =>
    playerRules.some((port) => blocks(member, port, server, snapshot)),
  );
  const blocksEverything = rule.program === null && rule.ports === null;
  const opensOtherPorts =
    rule.action === "allow" &&
    group.some((member) =>
      (member.ports ?? []).some(({ from, to }) => {
        const reopened = new Set(
          shownRules
            .filter((shown) => listsPort(member, shown))
            .map((shown) => shown.port)
            .filter((port) => from <= port && port <= to),
        );
        return reopened.size < to - from + 1;
      }),
    );
  return {
    ids: group.flatMap((member) => member.guid ?? []),
    name: rule.name,
    action: rule.action,
    enabled: rule.enabled,
    protocols: (["TCP", "UDP"] as const).filter((protocol) =>
      group.some((member) => member.protocols.includes(protocol)),
    ),
    ports: (rule.ports ?? []).map(formatRange).join(", "),
    program: rule.program,
    programMissing:
      rule.program !== null && (await isProgramMissing(rule.program)),
    limitedProfiles: limitedProfiles(rule, snapshot.activeProfiles),
    addressLimited: rule.addressLimited,
    blocksServer,
    opensOtherPorts,
    otherServers,
    // Pas la règle « Autoriser » du programme : Windows reposerait la
    // question au prochain démarrage, et un refus bloquerait le serveur. Ni
    // une règle dont aucun port ne sera rouvert (RCON d'ARK ouvert exprès),
    // ni un blocage qui n'empêche pas les joueurs de rejoindre (IP bannie,
    // RCON fermé exprès), ni celui de tout le trafic du PC.
    preselected:
      rule.guid !== null &&
      otherServers.length === 0 &&
      (rule.action === "block"
        ? blocksServer && !blocksEverything
        : rule.program === null && listsShownPort),
  };
}

/** Réunit les doublons et la paire TCP + UDP que Windows crée par programme. */
function groupRules(rules: WindowsRule[]): WindowsRule[][] {
  const groups = new Map<string, WindowsRule[]>();
  for (const rule of rules) {
    const key = JSON.stringify([
      rule.name,
      rule.action,
      rule.enabled,
      rule.program?.toLowerCase(),
      rule.guid !== null,
      rule.ports,
      rule.profiles,
      rule.addressLimited,
    ]);
    groups.set(key, [...(groups.get(key) ?? []), rule]);
  }
  return [...groups.values()];
}

/** Celles qui bloquent d'abord, puis par programme et par nom. */
const byImportance = (
  first: ExistingFirewallRule,
  second: ExistingFirewallRule,
): number =>
  Number(second.blocksServer) - Number(first.blocksServer) ||
  (first.program ?? "").localeCompare(second.program ?? "") ||
  first.name.localeCompare(second.name);

/**
 * Règles que Nexum n'a pas créées : celles du serveur (un de ses ports, ou
 * son programme) et celles d'une autre copie du jeu, hors de Nexum. Un simple
 * nom ressemblant ne suffit pas, une règle livrée avec Windows non plus.
 */
export async function findExistingRules(
  request: ScanRequest,
  snapshot: FirewallSnapshot,
): Promise<ExistingFirewallScan> {
  const { server, servers, shownRules, customRules } = request;
  const foreign = snapshot.rules.filter(
    (rule) => !isNexumRule(rule, shownRules, customRules),
  );
  const serverRules = foreign.filter(
    (rule) =>
      concernsServer(rule, server) ||
      (rule.program === null &&
        shownRules.some((shown) => listsPort(rule, shown))) ||
      // Sinon un port serait « Bloqué » sans que la page dise par quoi
      shownRules.some((shown) => blocks(rule, shown, server, snapshot)),
  );
  const otherCopies = foreign.filter(
    ({ program }) =>
      program !== null &&
      isGameProgram(program, server.gameType) &&
      !servers.some((known) => isServerProgram(program, known)),
  );
  const toRows = async (rules: WindowsRule[]) =>
    (
      await Promise.all(
        groupRules(rules).map((group) =>
          toExistingRule(group, request, snapshot),
        ),
      )
    ).sort(byImportance);
  return {
    ports: shownRules.map((shown) => portState(shown, request, snapshot)),
    serverRules: await toRows(serverRules),
    otherCopies: await toRows(otherCopies),
  };
}
