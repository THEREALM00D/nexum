import AdminBanner from "./AdminBanner";
import CustomRules from "./CustomRules";
import ExistingRules from "./ExistingRules";
import StandardRules from "./StandardRules";
import type { NamedRulesFirewall } from "./useNamedRulesFirewall";

/** Contenu de la page Réseau, le même pour tous les jeux. */
export default function FirewallSections({
  firewall,
}: {
  firewall: NamedRulesFirewall;
}) {
  return (
    <>
      <AdminBanner isAdmin={firewall.isAdmin} />
      <StandardRules
        rules={firewall.rules}
        ports={firewall.existing?.ports}
        loading={firewall.loading}
        onRefresh={firewall.refresh}
        onToggle={firewall.onToggle}
        onApplyAll={firewall.onApplyAll}
        onRemoveAll={firewall.onRemoveAll}
      />
      <ExistingRules firewall={firewall} />
      <CustomRules
        rules={firewall.customRules}
        loading={firewall.loading}
        onRefresh={firewall.refresh}
      />
    </>
  );
}
