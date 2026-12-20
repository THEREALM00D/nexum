import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ExistingFirewallRule } from "@shared/types";
import { useNotification } from "../../context/NotificationContext";
import { errorMessage } from "../../utils/appErrorMessage";
import {
  firewallErrorMessage,
  type NamedRulesFirewall,
} from "./useNamedRulesFirewall";

/** Les GUID d'une ligne ne sont que dans cette ligne ; sans GUID : décrite. */
export const ruleKey = (rule: ExistingFirewallRule): string =>
  rule.ids[0] ??
  [rule.name, rule.action, rule.protocols, rule.ports, rule.program].join("|");

/** Suppression à confirmer. `replace` : crée aussi les règles de Nexum. */
export interface PendingRemoval {
  mode: "replace" | "delete";
  rules: ExistingFirewallRule[];
}

/** Sélection et suppression des règles que Nexum n'a pas créées. */
export function useExistingRules({
  serverId,
  existing,
  namedRules,
  rules: statuses,
  refresh,
}: NamedRulesFirewall) {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const [pending, setPending] = useState<PendingRemoval | null>(null);
  const [working, setWorking] = useState(false);
  // Cases changées par l'utilisateur, gardées d'une analyse à l'autre (les
  // GUID sont stables) ; les autres lignes suivent la présélection.
  const [choices, setChoices] = useState<Record<string, boolean>>({});

  const serverRules = existing?.serverRules ?? [];
  const otherCopies = existing?.otherCopies ?? [];
  // Remplacer n'ouvre jamais un port d'administration (RCON, REST) fermé ou
  // bloqué jusque-là : « Activer » et « Tout appliquer » servent à ça.
  const rulesToCreate = namedRules.filter(
    (rule, index) =>
      !rule.adminOnly ||
      statuses[index]?.active ||
      existing?.ports[index]?.state === "open",
  );
  const selectedServerRules = serverRules.filter(
    (rule) => choices[ruleKey(rule)] ?? rule.preselected,
  );
  // Rien de coché d'office dans les autres copies
  const selectedCopies = otherCopies.filter((rule) => choices[ruleKey(rule)]);
  const selected = new Set(
    [...selectedServerRules, ...selectedCopies].map(ruleKey),
  );

  const toggle = (rule: ExistingFirewallRule) =>
    setChoices({ ...choices, [ruleKey(rule)]: !selected.has(ruleKey(rule)) });

  const selectMissing = () =>
    setChoices({
      ...choices,
      ...Object.fromEntries(
        otherCopies
          .filter((rule) => rule.programMissing)
          .map((rule) => [ruleKey(rule), true]),
      ),
    });

  const confirm = async () => {
    if (!pending || !serverId) return;
    const { mode, rules } = pending;
    const ids = rules.flatMap((rule) => rule.ids);
    setWorking(true);
    try {
      const result = await window.api.firewall.replaceExistingRules(
        serverId,
        namedRules,
        ids,
        mode === "replace" ? rulesToCreate : [],
      );
      if (result.success)
        notify(
          mode === "replace"
            ? t("existingRules.dialog.replaced")
            : t("existingRules.dialog.deletedDone", { count: ids.length }),
          "success",
        );
      else notify(firewallErrorMessage(t, result.error), "error");
      setPending(null);
      // Invite refusée : rien n'a changé, la sélection est gardée
      if (result.error !== "UAC_CANCELLED") await refresh();
    } catch (error) {
      notify(errorMessage(t, error), "error");
      // Les règles ont pu être supprimées avant l'erreur : liste à relire
      setPending(null);
      await refresh();
    } finally {
      setWorking(false);
    }
  };

  return {
    serverRules,
    otherCopies,
    selected,
    selectedServerRules,
    selectedCopies,
    rulesToCreate,
    toggle,
    selectMissing,
    pending,
    setPending,
    working,
    confirm,
  };
}
