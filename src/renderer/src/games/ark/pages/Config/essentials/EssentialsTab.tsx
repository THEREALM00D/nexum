import { memo } from "react";
import { Alert, Button, Stack } from "@mui/material";
import InputIcon from "@mui/icons-material/Input";
import { useTranslation } from "react-i18next";
import LoadingSkeleton from "../../../../../components/common/LoadingSkeleton";
import CopyConfigButton from "../../../components/copyConfig/CopyConfigButton";
import { useConfigSaved } from "../ConfigTabs";
import { useArkSettingsDraft } from "../settings/ArkSettingsContext";
import SettingsSaveButtons from "../settings/components/SettingsSaveButtons";
import ClusterSection from "./ClusterSection";
import EssentialsSection from "./EssentialsSection";
import { ADVANCED_SECTION, ESSENTIAL_SECTIONS } from "./sections";
import ServerApiSection from "./serverApi/ServerApiSection";
import { useServerApiInfo } from "./serverApi/useServerApiInfo";

/**
 * Onglet Essentiels (ex-Général compris) : serveur, accès, ports, créatures,
 * cluster, ServerAPI (s'il est installé) et options avancées. Même brouillon que Réglages de jeu
 * (`ArkSettingsProvider`) : un seul Enregistrer, aucune copie des valeurs.
 * En `memo` (prop stable) : un changement d'onglet ne le re-rend pas.
 */
function EssentialsTab({ onOpenImport }: { onOpenImport: () => void }) {
  const { t } = useTranslation();
  const settings = useArkSettingsDraft();
  const { otherDirty } = useConfigSaved();
  const serverApi = useServerApiInfo();

  return (
    <Stack spacing={2}>
      <Alert severity="info">{t("arkEssentials.notice")}</Alert>
      {settings.running && (
        <Alert severity="warning">{t("configPage.lockedWhileRunning")}</Alert>
      )}
      <Stack
        direction="row"
        useFlexGap
        sx={{ gap: 1, flexWrap: "wrap", alignItems: "center" }}
      >
        <Button
          variant="outlined"
          startIcon={<InputIcon />}
          onClick={onOpenImport}
        >
          {t("arkLaunchImport.openDialog")}
        </Button>
        <CopyConfigButton unsaved={settings.changeCount > 0 || otherDirty} />
        <Stack
          direction="row"
          useFlexGap
          sx={{ gap: 1, flexWrap: "wrap", ml: "auto" }}
        >
          <SettingsSaveButtons />
        </Stack>
      </Stack>
      {ESSENTIAL_SECTIONS.map((section) => (
        <LoadingSkeleton
          key={section.group}
          loading={settings.loading}
          fullWidth
        >
          <EssentialsSection {...section} />
        </LoadingSkeleton>
      ))}
      <LoadingSkeleton loading={settings.loading} fullWidth>
        <ClusterSection />
      </LoadingSkeleton>
      {/* Seulement si ServerAPI est installé : rien tant que ce n'est pas su. */}
      {serverApi.info && (
        <LoadingSkeleton loading={settings.loading} fullWidth>
          <ServerApiSection
            info={serverApi.info}
            onRefresh={serverApi.refresh}
          />
        </LoadingSkeleton>
      )}
      <LoadingSkeleton loading={settings.loading} fullWidth>
        <EssentialsSection {...ADVANCED_SECTION} />
      </LoadingSkeleton>
    </Stack>
  );
}

export default memo(EssentialsTab);
