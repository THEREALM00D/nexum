import type { FirewallNamedRule } from "../../shared/types";
import { readFirewall, type FirewallSnapshot } from "./registryRules";
import { listsPort } from "./ruleMatch";

// État des règles que Nexum crée par leur nom, lu dans le registre
// (`readFirewall`) : une lecture pour toutes les règles, quelle que soit la
// langue de Windows. Fonctions pures, sauf `readFirewallShared`.

type PortRule = Pick<FirewallNamedRule, "port" | "protocol">;

// `netsh … name=` ignore la casse : même règle ici
const sameName = (first: string, second: string): boolean =>
  first.toLowerCase() === second.toLowerCase();

/**
 * Une règle de ce nom ouvre ce port : activée, « Autoriser », ce port (ou
 * tous, comme `appliesTo` de `ruleMatch.ts`) dans ce protocole. ⚠️ Pas
 * seulement « le nom existe » : une règle désactivée dans Windows, ou dont le
 * port a été changé, n'ouvre rien.
 */
export const opensNamedPort = (
  { rules }: FirewallSnapshot,
  name: string,
  port: PortRule,
): boolean =>
  rules.some(
    (rule) =>
      sameName(rule.name, name) &&
      rule.action === "allow" &&
      rule.enabled &&
      (rule.ports === null
        ? rule.protocols.includes(port.protocol)
        : listsPort(rule, port)),
  );

/**
 * Pour chaque règle, dans l'ordre reçu : elle ouvre son port, ou son ancien
 * nom sans port l'ouvre (une ancienne règle d'un autre serveur, sur un autre
 * port, ne compte pas).
 */
export const namedRuleStates = (
  snapshot: FirewallSnapshot,
  namedRules: FirewallNamedRule[],
): boolean[] =>
  namedRules.map(
    (rule) =>
      opensNamedPort(snapshot, rule.name, rule) ||
      (!!rule.legacyName && opensNamedPort(snapshot, rule.legacyName, rule)),
  );

/**
 * Après une suppression : il reste une règle de ce nom, activée ou non (dans
 * ce protocole s'il est donné, sur ce port s'il est donné).
 */
export const hasNamedRule = (
  { rules }: FirewallSnapshot,
  name: string,
  protocol?: "TCP" | "UDP",
  port?: number,
): boolean =>
  rules.some(
    (rule) =>
      sameName(rule.name, name) &&
      (!protocol || rule.protocols.includes(protocol)) &&
      (!protocol || port === undefined || listsPort(rule, { port, protocol })),
  );

let pendingRead: Promise<FirewallSnapshot> | null = null;

/**
 * Lecture partagée par les demandes simultanées de la page Réseau (état des
 * règles, règles perso, règles des autres outils). Jamais après une action :
 * la lecture en cours a pu commencer avant, `readFirewall` à la place.
 */
export function readFirewallShared(): Promise<FirewallSnapshot> {
  pendingRead ??= readFirewall().finally(() => {
    pendingRead = null;
  });
  return pendingRead;
}
