import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useArmaReforgerFirewall } from "./hooks/useArmaReforgerFirewall";
import AdminBanner from "../../../../components/firewall/AdminBanner";
import StandardRules from "../../../../components/firewall/StandardRules";
import CustomRules from "../../../../components/firewall/CustomRules";
import FormPage from "../../../../components/common/FormPage";
import PageHeader from "../../../../components/common/PageHeader";
import { armaReforgerConfigService } from "../../services/configService";

export default function ArmaReforgerNetwork() {
  const { t } = useTranslation();
  const [ports, setPorts] = useState({ game: 2001, query: 17777 });
  const [portsReady, setPortsReady] = useState(false);

  useEffect(() => {
    armaReforgerConfigService
      .readConfig()
      .then((view) =>
        setPorts({ game: Number(view.bindPort), query: Number(view.a2sPort) }),
      )
      .catch(() => {})
      .finally(() => setPortsReady(true));
  }, []);

  const {
    isAdmin,
    rules,
    customRules,
    loading,
    refresh,
    onToggle,
    onApplyAll,
    onRemoveAll,
  } = useArmaReforgerFirewall(ports.game, ports.query, portsReady);

  return (
    <FormPage>
      <PageHeader
        title={t("armaReforgerNetwork.title")}
        subtitle={t("armaReforgerNetwork.subtitle")}
      />

      <AdminBanner isAdmin={isAdmin} />

      <StandardRules
        rules={rules}
        loading={loading}
        onRefresh={refresh}
        onToggle={onToggle}
        onApplyAll={onApplyAll}
        onRemoveAll={onRemoveAll}
      />

      <CustomRules rules={customRules} loading={loading} onRefresh={refresh} />
    </FormPage>
  );
}
