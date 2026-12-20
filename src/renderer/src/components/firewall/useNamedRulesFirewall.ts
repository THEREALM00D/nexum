import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { useNotification } from "../../context/NotificationContext";
import { useServer } from "../../context/ServerContext";
import type {
  ExistingFirewallScan,
  FirewallNamedRule,
  FirewallRuleStatus,
} from "@shared/types";
import { appErrorMessage, errorMessage } from "../../utils/appErrorMessage";

// Traduit les codes d'erreur du FirewallManager (main/firewall/firewallErrors.ts,
// FW_ERROR). Tout autre texte est une erreur brute, affichée telle quelle.
export function firewallErrorMessage(
  t: TFunction,
  error: string | undefined,
): string {
  switch (error) {
    case "UAC_CANCELLED":
      return t("network.errors.uacCancelled");
    case "INVALID_RULE":
      return t("network.errors.invalidRule");
    case "NOT_APPLIED":
      return t("network.errors.notApplied");
    case "RULES_CHANGED":
      return t("existingRules.rulesChanged");
    case "TOO_MANY_RULES":
      return t("existingRules.tooManyRules");
    case "SCAN_FAILED":
      return t("existingRules.scanFailed");
    default:
      return appErrorMessage(t, error);
  }
}

// Règle envoyée au main, sans l'état affiché
const namedRule = ({
  name,
  port,
  protocol,
  legacyName,
}: FirewallRuleStatus): FirewallNamedRule => ({
  name,
  port,
  protocol,
  legacyName,
});

/**
 * Règles de pare-feu « nommées » d'un jeu (Valheim, Astroneer…) + règles
 * personnalisées. « Tout appliquer » / « Tout supprimer » passent par une
 * opération groupée : l'app ne tourne pas en admin, Windows ne demande donc
 * qu'UNE confirmation (UAC) pour tout le lot.
 */
export function useNamedRulesFirewall(
  rules: FirewallNamedRule[],
  /**
   * Faux tant que les ports viennent encore de la config du serveur : on
   * reste en chargement au lieu de vérifier (et d'afficher) des règles aux
   * ports par défaut.
   */
  ready = true,
) {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const serverId = useServer().state.activeServerId;
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  // Règles connues d'avance : affichées tout de suite (état en skeleton
  // pendant la vérification) plutôt qu'un tableau vide.
  const [statuses, setStatuses] = useState<FirewallRuleStatus[]>(() =>
    rules.map((rule) => ({ ...rule, active: false })),
  );
  // Règles que Nexum n'a pas créées ; null : pas encore lues, ou illisibles
  const [existing, setExisting] = useState<ExistingFirewallScan | null>(null);
  const [customRules, setCustomRules] = useState<FirewallRuleStatus[]>([]);
  const [loading, setLoading] = useState(true);
  // Clé stable : `rules` est recalculé à chaque rendu par l'appelant
  const rulesKey = JSON.stringify(rules);
  const namedRules = useMemo<FirewallNamedRule[]>(
    () => JSON.parse(rulesKey),
    [rulesKey],
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [admin, custom, actives, scan] = await Promise.all([
        window.api.firewall.isAdmin(),
        window.api.firewall.listCustomRules(),
        window.api.firewall.checkNamedRules(namedRules),
        // Facultatif : sans cette lecture, la page garde ses autres règles
        serverId
          ? window.api.firewall
              .scanExistingRules(serverId, namedRules)
              .catch((error) => {
                console.error("[useNamedRulesFirewall] scan:", error);
                return null;
              })
          : null,
      ]);
      setIsAdmin(admin);
      setStatuses(
        namedRules.map((rule, index) => ({ ...rule, active: actives[index] })),
      );
      setCustomRules(custom);
      setExisting(scan);
    } catch (error) {
      notify(errorMessage(t, error), "error");
    } finally {
      setLoading(false);
    }
  }, [namedRules, serverId, notify, t]);

  useEffect(() => {
    if (ready) refresh();
  }, [refresh, ready]);

  const report = useCallback(
    (result: { success: boolean; error?: string }, successMessage: string) => {
      if (result.success) notify(successMessage, "success");
      else notify(firewallErrorMessage(t, result.error), "error");
    },
    [notify, t],
  );

  // Une règle seule passe par le même lot que « Tout appliquer » : l'ancienne
  // règle sans port de ce serveur est remplacée ou supprimée avec elle.
  const onToggle = useCallback(
    async (rule: FirewallRuleStatus) => {
      const named = namedRule(rule);
      try {
        if (rule.active) {
          report(
            await window.api.firewall.removeNamedRules([named]),
            t("network.standard.ruleRemoved", { name: rule.name }),
          );
        } else {
          report(
            await window.api.firewall.applyNamedRules([named]),
            t("network.standard.ruleAdded", { name: rule.name }),
          );
        }
      } catch (error) {
        notify(errorMessage(t, error), "error");
      }
    },
    [notify, report, t],
  );

  const onApplyAll = useCallback(async () => {
    try {
      report(
        await window.api.firewall.applyNamedRules(namedRules),
        t("network.standard.allApplied"),
      );
    } catch (error) {
      notify(errorMessage(t, error), "error");
    }
  }, [namedRules, notify, report, t]);

  const onRemoveAll = useCallback(async () => {
    try {
      report(
        await window.api.firewall.removeNamedRules(namedRules),
        t("network.standard.allRemoved"),
      );
    } catch (error) {
      notify(errorMessage(t, error), "error");
    }
  }, [namedRules, notify, report, t]);

  return {
    serverId,
    namedRules,
    existing,
    isAdmin,
    rules: statuses,
    customRules,
    loading,
    refresh,
    onToggle,
    onApplyAll,
    onRemoveAll,
  };
}

export type NamedRulesFirewall = ReturnType<typeof useNamedRulesFirewall>;
