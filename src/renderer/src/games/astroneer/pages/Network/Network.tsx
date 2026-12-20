import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { astroConfigService } from "../../services/configService";
import { useAstroneerFirewall } from "./hooks/useAstroneerFirewall";
import FirewallSections from "../../../../components/firewall/FirewallSections";
import FormPage from "../../../../components/common/FormPage";
import PageHeader from "../../../../components/common/PageHeader";

export default function AstroneerNetwork() {
  const { t } = useTranslation();
  const [gamePort, setGamePort] = useState(8777);
  const [portReady, setPortReady] = useState(false);

  useEffect(() => {
    astroConfigService
      .readConfig()
      .then((cfg) => setGamePort(Number(cfg.Port) || 8777))
      .catch(() => {})
      .finally(() => setPortReady(true));
  }, []);

  const firewall = useAstroneerFirewall(gamePort, portReady);

  return (
    <FormPage>
      <PageHeader
        title={t("astroneerNetwork.title")}
        subtitle={t("astroneerNetwork.subtitle")}
      />

      <FirewallSections firewall={firewall} />
    </FormPage>
  );
}
