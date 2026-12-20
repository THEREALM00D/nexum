import { useTranslation } from "react-i18next";
import { useServer } from "../../../../context/ServerContext";
import { usePalworldFirewall } from "./hooks/usePalworldFirewall";
import FirewallSections from "../../../../components/firewall/FirewallSections";
import FormPage from "../../../../components/common/FormPage";
import PageHeader from "../../../../components/common/PageHeader";

export default function Network() {
  const { t } = useTranslation();
  const { state } = useServer();
  const firewall = usePalworldFirewall(state.serverPath);

  return (
    <FormPage>
      <PageHeader title={t("network.title")} subtitle={t("network.subtitle")} />

      <FirewallSections firewall={firewall} />
    </FormPage>
  );
}
