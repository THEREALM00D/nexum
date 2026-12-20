import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDragonwildsFirewall } from "./hooks/useDragonwildsFirewall";
import FirewallSections from "../../../../components/firewall/FirewallSections";
import FormPage from "../../../../components/common/FormPage";
import PageHeader from "../../../../components/common/PageHeader";

export default function DragonwildsNetwork() {
  const { t } = useTranslation();
  const [ports, setPorts] = useState({ game: 7777, beacon: 8888 });
  const [portsReady, setPortsReady] = useState(false);

  useEffect(() => {
    window.api.dragonwilds
      .getConfig()
      .then((cfg) => setPorts({ game: cfg.port, beacon: cfg.beaconPort }))
      .catch(() => {})
      .finally(() => setPortsReady(true));
  }, []);

  const firewall = useDragonwildsFirewall(ports.game, ports.beacon, portsReady);

  return (
    <FormPage>
      <PageHeader
        title={t("dragonwildsNetwork.title")}
        subtitle={t("dragonwildsNetwork.subtitle")}
      />

      <FirewallSections firewall={firewall} />
    </FormPage>
  );
}
