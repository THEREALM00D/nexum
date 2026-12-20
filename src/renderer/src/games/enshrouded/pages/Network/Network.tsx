import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useEnshroudedFirewall } from "./hooks/useEnshroudedFirewall";
import FirewallSections from "../../../../components/firewall/FirewallSections";
import FormPage from "../../../../components/common/FormPage";
import { enshroudedConfigService } from "../../services/configService";
import PageHeader from "../../../../components/common/PageHeader";

export default function EnshroudedNetwork() {
  const { t } = useTranslation();
  const [queryPort, setQueryPort] = useState(15637);
  const [portReady, setPortReady] = useState(false);

  useEffect(() => {
    enshroudedConfigService
      .readConfig()
      .then((cfg) => setQueryPort(cfg.queryPort))
      .catch(() => {})
      .finally(() => setPortReady(true));
  }, []);

  const firewall = useEnshroudedFirewall(queryPort, portReady);

  return (
    <FormPage>
      <PageHeader
        title={t("enshroudedNetwork.title")}
        subtitle={t("enshroudedNetwork.subtitle")}
      />

      <FirewallSections firewall={firewall} />
    </FormPage>
  );
}
