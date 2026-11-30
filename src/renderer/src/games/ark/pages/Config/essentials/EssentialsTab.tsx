import { memo, useMemo } from "react";
import { Alert, Box, Divider, Paper, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { ARK_SETTINGS_BY_ID } from "@shared/arkSettings";
import {
  ESSENTIAL_IDS,
  launchFieldDef,
  launchFieldId,
  type ArkLaunchField,
} from "@shared/arkSettings/essentials";
import LoadingSkeleton from "../../../../../components/common/LoadingSkeleton";
import SectionTitle from "../../../../../components/common/SectionTitle";
import { useArkSettingsDraft } from "../settings/ArkSettingsContext";
import SettingsSaveButtons from "../settings/components/SettingsSaveButtons";
import CatalogSettingRow from "../settings/components/CatalogSettingRow";
import {
  catalogSettingItem,
  type SettingItem,
} from "../settings/hooks/useSettingsGroups";
import ClusterSection from "./ClusterSection";

type Entry = ArkLaunchField | { catalog: string };

// Joueurs max et ports : config de lancement de Nexum (identifiants
// `nexum:<champ>`, libellés de l'onglet Général) ; le reste vient du
// catalogue des options de lancement.
const SECTIONS: { group: string; entries: Entry[] }[] = [
  {
    group: "server",
    entries: ["maxPlayers", { catalog: ESSENTIAL_IDS.serverPlatform }],
  },
  { group: "ports", entries: ["port", "queryPort", "rconPort"] },
  {
    group: "creatures",
    entries: [{ catalog: ESSENTIAL_IDS.forceRespawnDinos }],
  },
];

/**
 * Onglet Essentiels : joueurs max, plateformes, ports, créatures et cluster.
 * Même brouillon que Réglages de jeu (`ArkSettingsProvider`) : un seul
 * Enregistrer, aucune copie des valeurs.
 */
function EssentialsTab() {
  const { t, i18n } = useTranslation();
  const settings = useArkSettingsDraft();

  const sections = useMemo(
    () =>
      SECTIONS.map(({ group, entries }) => ({
        group,
        items: entries.flatMap((entry): SettingItem[] => {
          if (typeof entry === "string")
            return [
              {
                id: launchFieldId(entry),
                file: "cli",
                def: launchFieldDef(entry),
                key: entry,
                label: t(`arkConfig.fields.${entry}.label`),
                description: t(`arkConfig.fields.${entry}.description`),
              },
            ];
          const definition = ARK_SETTINGS_BY_ID.get(entry.catalog);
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
      {sections.map(({ group, items }) => (
        <LoadingSkeleton key={group} loading={settings.loading} fullWidth>
          <Paper sx={{ p: 2.5 }}>
            <SectionTitle sx={{ mb: 1 }}>
              {t(`arkEssentials.groups.${group}`)}
            </SectionTitle>
            <Stack divider={<Divider flexItem />}>
              {items.map((item) => (
                <Box key={item.id}>
                  <CatalogSettingRow item={item} />
                </Box>
              ))}
            </Stack>
          </Paper>
        </LoadingSkeleton>
      ))}
      <LoadingSkeleton loading={settings.loading} fullWidth>
        <ClusterSection />
      </LoadingSkeleton>
    </Stack>
  );
}

// Sans props : en memo, un changement d'onglet de la page ne le re-rend pas.
export default memo(EssentialsTab);
