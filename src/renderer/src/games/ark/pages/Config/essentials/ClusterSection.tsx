import { useEffect, useState } from "react";
import { Box, Button, Paper, Stack, TextField } from "@mui/material";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import { useTranslation } from "react-i18next";
import { ARK_SETTINGS_BY_ID } from "@shared/arkSettings";
import { ESSENTIAL_IDS } from "@shared/arkSettings/essentials";
import FolderField from "../../../../../components/common/FolderField";
import SectionTitle from "../../../../../components/common/SectionTitle";
import SwitchField from "../../../../../components/common/SwitchField";
import { SMALL_FIELD_HEIGHT } from "../../../../../theme";
import { useArkSettingsDraft } from "../settings/ArkSettingsContext";
import CatalogSettingRow from "../settings/components/CatalogSettingRow";
import { catalogSettingItem } from "../settings/hooks/useSettingsGroups";

/** Identifiant de cluster aléatoire : le même à coller sur chaque serveur. */
const newClusterId = () => crypto.randomUUID().replace(/-/g, "").slice(0, 12);

/**
 * Cluster (options de lancement `-clusterid`, `-ClusterDirOverride`,
 * `-NoTransferFromFiltering`) dans le brouillon de la page. Actif dès qu'un
 * identifiant est écrit : l'interrupteur en génère un, le désactiver retire
 * l'identifiant et le dossier.
 */
export default function ClusterSection() {
  const { t } = useTranslation();
  const settings = useArkSettingsDraft();
  const disabled = settings.locked || settings.saving;
  const clusterId = settings.valueOf(ESSENTIAL_IDS.clusterId);
  const clusterDir = settings.valueOf(ESSENTIAL_IDS.clusterDir);
  // Ouverts à la main : un champ vidé pendant la saisie ne referme pas la
  // section.
  const [clusterOpen, setClusterOpen] = useState(false);
  const [dirOpen, setDirOpen] = useState(false);
  // Brouillon annulé ou enregistré : l'état des interrupteurs revient à ce
  // qui est écrit (sinon « Activé » restait affiché sans identifiant).
  useEffect(() => {
    if (settings.changeCount === 0) {
      setClusterOpen(false);
      setDirOpen(false);
    }
  }, [settings.changeCount]);
  const enabled = clusterOpen || clusterId !== "" || clusterDir !== "";
  const dirEnabled = dirOpen || clusterDir !== "";
  const noTransfer = ARK_SETTINGS_BY_ID.get(
    ESSENTIAL_IDS.noTransferFromFiltering,
  );

  const toggleCluster = (on: boolean) => {
    setClusterOpen(on);
    if (on) {
      // Désactivé puis réactivé : l'identifiant enregistré revient, sinon un
      // clic de trop sortait le serveur de son cluster.
      if (settings.isWritten(ESSENTIAL_IDS.clusterId)) {
        settings.revert(ESSENTIAL_IDS.clusterId);
        settings.revert(ESSENTIAL_IDS.clusterDir);
      } else if (!clusterId)
        settings.setValue(ESSENTIAL_IDS.clusterId, newClusterId());
      return;
    }
    setDirOpen(false);
    settings.setValue(ESSENTIAL_IDS.clusterId, null);
    settings.setValue(ESSENTIAL_IDS.clusterDir, null);
  };
  const toggleDir = (on: boolean) => {
    setDirOpen(on);
    if (on) settings.revert(ESSENTIAL_IDS.clusterDir);
    else settings.setValue(ESSENTIAL_IDS.clusterDir, null);
  };

  return (
    <Paper sx={{ p: 2.5 }}>
      <SectionTitle sx={{ mb: 1.5 }}>
        {t("arkEssentials.groups.cluster")}
      </SectionTitle>
      <Stack spacing={2}>
        <SwitchField
          checked={enabled}
          disabled={disabled}
          onChange={toggleCluster}
          label={t("arkEssentials.cluster.enable")}
          helper={t("arkEssentials.cluster.enableHelper")}
        />
        {enabled && (
          <>
            <Stack
              direction="row"
              useFlexGap
              sx={{ gap: 1, flexWrap: "wrap", alignItems: "flex-start" }}
            >
              <TextField
                size="small"
                label={t("arkSettings.clusterid.label")}
                value={clusterId}
                disabled={disabled}
                onChange={(event) =>
                  settings.setValue(ESSENTIAL_IDS.clusterId, event.target.value)
                }
                helperText={t("arkSettings.clusterid.description")}
                sx={{ flex: "1 1 260px" }}
              />
              <Button
                variant="outlined"
                startIcon={<AutorenewIcon />}
                disabled={disabled}
                onClick={() =>
                  settings.setValue(ESSENTIAL_IDS.clusterId, newClusterId())
                }
                sx={{ height: SMALL_FIELD_HEIGHT }}
              >
                {t("arkEssentials.cluster.generate")}
              </Button>
            </Stack>
            <SwitchField
              checked={dirEnabled}
              disabled={disabled}
              onChange={toggleDir}
              label={t("arkEssentials.cluster.customDir")}
              helper={t("arkEssentials.cluster.customDirHelper")}
            />
            {dirEnabled && (
              <FolderField
                label={t("arkSettings.ClusterDirOverride.label")}
                value={clusterDir}
                onChange={(folder) =>
                  settings.setValue(ESSENTIAL_IDS.clusterDir, folder)
                }
                disabled={disabled}
              />
            )}
          </>
        )}
        {noTransfer && (
          <Box sx={{ borderTop: 1, borderColor: "divider", pt: 0.5 }}>
            <CatalogSettingRow item={catalogSettingItem(noTransfer, t)} />
          </Box>
        )}
      </Stack>
    </Paper>
  );
}
