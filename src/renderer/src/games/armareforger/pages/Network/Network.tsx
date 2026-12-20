import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useArmaReforgerFirewall } from "./hooks/useArmaReforgerFirewall";
import FirewallSections from "../../../../components/firewall/FirewallSections";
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

  const firewall = useArmaReforgerFirewall(ports.game, ports.query, portsReady);

  return (
    <FormPage>
      <PageHeader
        title={t("armaReforgerNetwork.title")}
        subtitle={t("armaReforgerNetwork.subtitle")}
      />

      <FirewallSections firewall={firewall} />
    </FormPage>
  );
}
