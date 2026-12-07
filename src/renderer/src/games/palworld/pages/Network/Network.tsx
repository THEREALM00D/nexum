import { useTranslation } from "react-i18next";
import { useServer } from "../../../../context/ServerContext";
import { usePalworldFirewall } from "./hooks/usePalworldFirewall";
import AdminBanner from "../../../../components/firewall/AdminBanner";
import StandardRules from "../../../../components/firewall/StandardRules";
import CustomRules from "../../../../components/firewall/CustomRules";
import FormPage from "../../../../components/common/FormPage";
import PageHeader from "../../../../components/common/PageHeader";

export default function Network() {
  const { t } = useTranslation();
  const { state } = useServer();
  const {
    isAdmin,
    rules,
    customRules,
    loading,
    refresh,
    onToggle,
    onApplyAll,
    onRemoveAll,
  } = usePalworldFirewall(state.serverPath);

  return (
    <FormPage>
      <PageHeader title={t("network.title")} subtitle={t("network.subtitle")} />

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
