import { exec } from "child_process";
import { promisify } from "util";
import type { FirewallNamedRule } from "../../shared/types";
import {
  hasNamedRule,
  namedRuleStates,
  opensNamedPort,
  readFirewallShared,
} from "./namedRules";
import { readFirewall, type FirewallSnapshot } from "./registryRules";
import {
  isValidNamedRule,
  isValidRule,
  type RuleToRemove,
} from "./ruleCommands";

// État des règles de Nexum, lu dans le registre (`namedRules.ts`), avec un
// repli par `netsh` (nom seul) quand le registre est illisible.

const execAsync = promisify(exec);

/**
 * `fresh` : après une action, jamais la lecture partagée, qui a pu commencer
 * avant. null si la lecture échoue (PowerShell bloqué).
 */
async function snapshot(fresh: boolean): Promise<FirewallSnapshot | null> {
  try {
    return await (fresh ? readFirewall() : readFirewallShared());
  } catch (error) {
    console.error("[FirewallManager] readFirewall:", error);
    return null;
  }
}

/**
 * Repli : une règle de ce nom existe, activée ou non, dans n'importe quel
 * protocole. `netsh` répond dans la langue de Windows : seul le code de
 * sortie compte (« No rules match » n'est en anglais que sur un Windows
 * anglais, sinon la commande échoue aussi).
 */
async function ruleExists(name: string): Promise<boolean> {
  if (!isValidRule(name)) return false;
  try {
    const { stdout } = await execAsync(
      `netsh advfirewall firewall show rule name="${name}"`,
      { timeout: 5000 },
    );
    return !stdout.includes("No rules match");
  } catch (error: unknown) {
    const output = String((error as { stdout?: string })?.stdout ?? "");
    if (!output.includes("No rules match"))
      console.error("[FirewallManager] ruleExists:", name, error);
    return false;
  }
}

/**
 * Vrai pour chaque règle d'un jeu, dans l'ordre reçu, qui ouvre son port :
 * activée dans Windows, ancienne règle sans port comprise si elle ouvre
 * **ce** port. Repli : le nom existe.
 */
export async function checkNamedRules(
  rules: FirewallNamedRule[],
  fresh = false,
): Promise<boolean[]> {
  if (!rules.every(isValidNamedRule)) return rules.map(() => false);
  const state = await snapshot(fresh);
  if (state) return namedRuleStates(state, rules);
  return Promise.all(rules.map((rule) => ruleExists(rule.name)));
}

/** Règle perso ouverte (lecture partagée). Repli : le nom existe. */
export async function customRulesActive(
  rules: FirewallNamedRule[],
): Promise<boolean[]> {
  const state = await snapshot(false);
  return Promise.all(
    rules.map((rule) =>
      state ? opensNamedPort(state, rule.name, rule) : ruleExists(rule.name),
    ),
  );
}

/** Après une suppression : plus aucune règle de ce nom, activée ou non. */
export async function allRemoved(rules: RuleToRemove[]): Promise<boolean> {
  const state = await snapshot(true);
  if (!state) {
    // Le nom seul ne dit rien d'une règle perso supprimée dans un protocole
    // (le même nom peut exister dans l'autre) : seules sont vérifiées celles
    // dont le nom suffit, règle d'un jeu (nom propre à un protocole) ou
    // supprimée sans protocole.
    for (const rule of rules)
      if (
        (!rule.protocol || rule.port !== undefined) &&
        (await ruleExists(rule.name))
      )
        return false;
    return true;
  }
  return rules.every(
    (rule) =>
      !hasNamedRule(state, rule.name, rule.protocol) &&
      // Ancienne règle : seulement celle de ce port (`legacyDeleteCmds`)
      !(
        rule.legacyName &&
        rule.port &&
        hasNamedRule(state, rule.legacyName, rule.protocol, rule.port)
      ),
  );
}
