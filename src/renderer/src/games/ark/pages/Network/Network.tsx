import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useArkFirewall } from "./hooks/useArkFirewall";
import FirewallSections from "../../../../components/firewall/FirewallSections";
import FormPage from "../../../../components/common/FormPage";
import PageHeader from "../../../../components/common/PageHeader";
import { arkConfigService } from "../../services/configService";

export default function ArkNetwork() {
  const { t } = useTranslation();
  const [port, setPort] = useState(7777);
  const [portReady, setPortReady] = useState(false);

  useEffect(() => {
    arkConfigService
      .readConfig()
      .then((config) => setPort(Number(config.port)))
      .catch(() => {})
      .finally(() => setPortReady(true));
  }, []);

  const firewall = useArkFirewall(port, portReady);

  return (
    <FormPage>
      <PageHeader
        title={t("arkNetwork.title")}
        subtitle={t("arkNetwork.subtitle")}
      />

      <FirewallSections firewall={firewall} />
    </FormPage>
  );
}
