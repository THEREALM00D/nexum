import { memo, useMemo } from "react";
import { Alert, Box, Divider, Paper, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { ARK_SETTINGS_BY_ID } from "@shared/arkSettings";
import { ARK_ESSENTIALS } from "@shared/arkSettings/essentials";
import LoadingSkeleton from "../../../../../components/common/LoadingSkeleton";
import SectionTitle from "../../../../../components/common/SectionTitle";
import { useArkSettingsDraft } from "../settings/ArkSettingsContext";
import SettingRow from "../settings/components/SettingRow";
import SettingsSaveButtons from "../settings/components/SettingsSaveButtons";
import CatalogSettingRow from "../settings/components/CatalogSettingRow";
import { catalogSettingItem } from "../settings/hooks/useSettingsGroups";
import { useWildLevel } from "./useWildLevel";

const WILD_LEVEL_ID = "essentials:wildLevel";

/**
 * Onglet Essentiels : les réglages les plus modifiés, par thème. Mêmes
 * lignes (`SettingRow`) et même brouillon que Réglages de jeu : une
 * modification faite ici y apparaît aussitôt, et inversement.
 */
function EssentialsTab() {
  const { t, i18n } = useTranslation();
  const settings = useArkSettingsDraft();
  const wildLevel = useWildLevel(settings);
  const disabled = settings.locked || settings.saving;

  const groups = useMemo(
    () =>
      ARK_ESSENTIALS.map(({ group, ids }) => ({
        group,
        items: ids.flatMap((id) => {
          const definition = ARK_SETTINGS_BY_ID.get(id);
          return definition ? [catalogSettingItem(definition, t)] : [];
        }),
      })),
    // La langue change les libellés.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language],
  );

  return (
    <Stack spacing={2}>
      <Alert severity="info">{t("arkEssentials.notice")}</Alert>
      {settings.running && (
        <Alert severity="warning">{t("configPage.lockedWhileRunning")}</Alert>
      )}
      <Stack
        direction="row"
        useFlexGap
        sx={{ gap: 1, flexWrap: "wrap", justifyContent: "flex-end" }}
      >
        <SettingsSaveButtons />
      </Stack>
      {groups.map(({ group, items }) => (
        <LoadingSkeleton key={group} loading={settings.loading} fullWidth>
          <Paper sx={{ p: 2.5 }}>
            <SectionTitle sx={{ mb: 1 }}>
              {t(`arkSettingsUi.groups.${group}`)}
            </SectionTitle>
            <Stack divider={<Divider flexItem />}>
              {group === "creatures" && (
                <Box>
                  <SettingRow
                    id={WILD_LEVEL_ID}
                    label={t("arkEssentials.wildLevel.label")}
                    description={t("arkEssentials.wildLevel.description")}
                    type="int"
                    defaultValue=""
                    min={1}
                    value={wildLevel.value}
                    overridden={wildLevel.value !== ""}
                    written={wildLevel.written}
                    edited={wildLevel.edited}
                    disabled={disabled}
                    onChange={wildLevel.onChange}
                  />
                </Box>
              )}
              {items.map((item) => (
                <Box key={item.id}>
                  <CatalogSettingRow item={item} />
                </Box>
              ))}
            </Stack>
          </Paper>
        </LoadingSkeleton>
      ))}
    </Stack>
  );
}

// Sans props : en memo, un changement d'onglet de la page ne le re-rend pas.
export default memo(EssentialsTab);
