import type { FirewallNamedRule } from "../../shared/types";

/** Règle à supprimer : nom seul (règle perso) ou règle complète d'un jeu. */
export type RuleToRemove = {
  name: string;
  protocol?: "TCP" | "UDP";
  port?: number;
  legacyName?: string;
};

// Les noms de règles finissent dans une ligne de commande exécutée avec les
// droits admin : on n'accepte que des caractères sans signification pour
// cmd.exe (pas de " & | < > ^ % …) — sinon injection de commande élevée.
const SAFE_NAME = /^[\p{L}\p{N} _().:-]{1,80}$/u;

export function isValidRule(
  name: string,
  port?: number,
  protocol?: string,
): boolean {
  if (!SAFE_NAME.test(name)) return false;
  if (
    port !== undefined &&
    !(Number.isInteger(port) && port > 0 && port < 65536)
  )
    return false;
  if (protocol !== undefined && protocol !== "TCP" && protocol !== "UDP")
    return false;
  return true;
}

/** Nom, port, protocole et ancien nom éventuel valides. */
export const isValidNamedRule = (rule: RuleToRemove): boolean =>
  isValidRule(rule.name, rule.port, rule.protocol) &&
  (!rule.legacyName || isValidRule(rule.legacyName));

export const addCmd = (name: string, port: number, protocol: "TCP" | "UDP") =>
  `netsh advfirewall firewall add rule name="${name}" dir=in action=allow protocol=${protocol} localport=${port}`;

// `localport` (avec un protocole) : seule la règle de ce port est supprimée,
// pour une ancienne règle dont le nom est partagé par plusieurs serveurs.
export const deleteCmd = (
  name: string,
  protocol?: "TCP" | "UDP",
  port?: number,
) =>
  `netsh advfirewall firewall delete rule name="${name}"${protocol ? ` protocol=${protocol}` : ""}${protocol && port ? ` localport=${port}` : ""}`;

/** Ancienne règle de ce port, remplacée (application) ou supprimée. */
export const legacyDeleteCmds = (rule: RuleToRemove): string[] =>
  rule.legacyName && rule.protocol && rule.port
    ? [deleteCmd(rule.legacyName, rule.protocol, rule.port)]
    : [];

/** Règle d'un jeu (port et protocole connus), sans les autres champs. */
export const gameRuleOf = ({
  name,
  port,
  protocol,
  legacyName,
}: RuleToRemove): FirewallNamedRule[] =>
  protocol && port ? [{ name, port, protocol, legacyName }] : [];
