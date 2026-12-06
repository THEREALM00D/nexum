import { useMemo } from "react";
import { Divider, Paper, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ArkServerApiInfo } from "@shared/types";
import SectionTitle from "../../../../../../components/common/SectionTitle";
import CatalogSettingRow from "../../settings/components/CatalogSettingRow";
import { essentialFieldItem } from "../../settings/hooks/useSettingsGroups";
import ServerApiPlugins from "./ServerApiPlugins";

/**
 * ServerAPI installé (`AsaApiLoader.exe`) : interrupteur « Lancer avec
 * ServerAPI » (`nexum:useServerApi`, même brouillon que le reste de
 * l'onglet) et état des plugins.
 */
export default function ServerApiSection({
  info,
  onRefresh,
}: {
  info: ArkServerApiInfo;
  onRefresh: () => void;
}) {
  const { t, i18n } = useTranslation();
  const item = useMemo(
    () => essentialFieldItem("useServerApi", t),
    // La langue change les libellés.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language],
  );

  return (
    <Paper sx={{ p: 2.5 }}>
      <SectionTitle sx={{ mb: 1 }}>
        {t("arkEssentials.groups.serverApi")}
      </SectionTitle>
      <Stack spacing={1.5}>
        <CatalogSettingRow item={item} />
        <Divider />
        <ServerApiPlugins info={info} onRefresh={onRefresh} />
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {t("arkEssentials.serverApi.crashNote")}
        </Typography>
      </Stack>
    </Paper>
  );
}
