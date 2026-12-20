import { useTranslation } from "react-i18next";
import { useValheimConfig } from "../Config/hooks/useValheimConfig";
import { useValheimFirewall } from "./hooks/useValheimFirewall";
import FirewallSections from "../../../../components/firewall/FirewallSections";
import FormPage from "../../../../components/common/FormPage";
import PageHeader from "../../../../components/common/PageHeader";

export default function ValheimNetwork() {
  const { t } = useTranslation();
  const { config, loading: configLoading } = useValheimConfig();
  const gamePort = config.port || 2456;
  const firewall = useValheimFirewall(gamePort, !configLoading);

  return (
    <FormPage>
      <PageHeader
        title={t("valheimNetwork.title")}
        subtitle={t("valheimNetwork.subtitle")}
      />

      <FirewallSections firewall={firewall} />
    </FormPage>
  );
}
