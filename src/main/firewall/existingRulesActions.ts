import type {
  ExistingFirewallScan,
  FirewallNamedRule,
} from "../../shared/types";
import { findExistingRules, type ScanRequest } from "./existingRules";
import { FW_ERROR, type FirewallResult } from "./firewallErrors";
import { readFirewallShared } from "./namedRules";
import { readFirewall } from "./registryRules";
import {
  areValidIds,
  buildReplaceScript,
  isReplaced,
  MAX_REPLACED_RULES,
  runElevatedScript,
} from "./replaceRules";
import { isValidNamedRule } from "./ruleCommands";

/**
 * Règles que Nexum n'a pas créées et état réel des ports d'un serveur. Lecture
 * partagée avec l'état des règles de la page, sauf `fresh`.
 */
export const scanExistingRules = async (
  request: ScanRequest,
  fresh = false,
): Promise<ExistingFirewallScan> =>
  findExistingRules(
    request,
    await (fresh ? readFirewall() : readFirewallShared()),
  );

const failure = (error: string): FirewallResult => ({ success: false, error });

/**
 * Crée `rulesToCreate` puis supprime les règles `ids`, en une seule invite
 * UAC. Seules celles que l'analyse propose pour ce serveur sont acceptées.
 */
export async function replaceExistingRules(
  request: ScanRequest,
  ids: string[],
  rulesToCreate: FirewallNamedRule[],
  isAdmin: boolean,
): Promise<FirewallResult> {
  if (ids.length > MAX_REPLACED_RULES) return failure(FW_ERROR.tooManyRules);
  if (!areValidIds(ids) || !rulesToCreate.every(isValidNamedRule))
    return failure(FW_ERROR.invalidRule);

  const scan = await scanExistingRules(request, true).catch((error) => {
    console.error("[replaceExistingRules] scan:", error);
    return null;
  });
  if (!scan) return failure(FW_ERROR.scanFailed);
  const offered = [...scan.serverRules, ...scan.otherCopies].flatMap(
    (rule) => rule.ids,
  );
  // Règle disparue ou changée depuis l'affichage
  if (!ids.every((id) => offered.includes(id)))
    return failure(FW_ERROR.rulesChanged);

  try {
    await runElevatedScript(buildReplaceScript(ids, rulesToCreate), isAdmin);
  } catch (error) {
    // Arrêté après le délai (invite laissée ouverte), sinon invite refusée
    const timedOut = (error as { killed?: boolean }).killed === true;
    return failure(timedOut ? FW_ERROR.notApplied : FW_ERROR.uacCancelled);
  }
  const replaced = await readFirewall().then(
    (snapshot) => isReplaced(ids, rulesToCreate, snapshot),
    () => false,
  );
  return replaced ? { success: true } : failure(FW_ERROR.notApplied);
}
