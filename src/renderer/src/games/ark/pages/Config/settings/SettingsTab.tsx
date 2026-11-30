import { memo } from "react";
import {
  Alert,
  InputAdornment,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useTranslation } from "react-i18next";
import LoadingSkeleton, {
  skeletonRows,
} from "../../../../../components/common/LoadingSkeleton";
import ScrollPanel from "../../../../../components/common/ScrollPanel";
import { useArkSettingsDraft } from "./ArkSettingsContext";
import {
  useSettingsGroups,
  type SettingsFileFilter,
} from "./hooks/useSettingsGroups";

// Vue par fichier : comme les guides (« à mettre dans Game.ini »).
const FILE_FILTERS: SettingsFileFilter[] = ["all", "gus", "game", "cli"];
import SettingsGroupHeader from "./components/SettingsGroupHeader";
import SettingsList from "./components/SettingsList";
import SettingsSaveButtons from "./components/SettingsSaveButtons";

const noop = () => {};

/**
 * Onglet Réglages de jeu : tous les réglages ASA du catalogue
 * (src/shared/arkSettings) par thème, plus ceux des fichiers que Nexum ne
 * connaît pas et ceux des mods. Seules les modifications sont écrites. La
 * liste défile seule (ScrollPanel) : recherche et Enregistrer restent en vue.
 */
function SettingsTab() {
  const { t } = useTranslation();
  // Brouillon de la page, partagé avec l'onglet Essentiels.
  const settings = useArkSettingsDraft();
  const groups = useSettingsGroups(settings.unknown);

  const header = (
    <Stack
      direction="row"
      useFlexGap
      sx={{ gap: 1.5, flexWrap: "wrap", alignItems: "center", p: 2, pb: 1 }}
    >
      <TextField
        size="small"
        value={groups.search}
        onChange={(event) => groups.setSearch(event.target.value)}
        placeholder={t("arkSettingsUi.search")}
        slotProps={{
          htmlInput: { "aria-label": t("arkSettingsUi.search") },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 18, color: "text.disabled" }} />
              </InputAdornment>
            ),
          },
        }}
        sx={{ flex: "1 1 280px" }}
      />
      <ToggleButtonGroup
        exclusive
        size="small"
        value={groups.fileFilter}
        onChange={(_, next: SettingsFileFilter | null) =>
          next && groups.setFileFilter(next)
        }
        aria-label={t("arkSettingsUi.fileFilter.label")}
        sx={{ flexWrap: "wrap" }}
      >
        {FILE_FILTERS.map((filter) => (
          <ToggleButton
            key={filter}
            value={filter}
            sx={{ textTransform: "none" }}
          >
            {filter === "all"
              ? t("arkSettingsUi.fileFilter.all")
              : t(`arkSettingsUi.sources.${filter}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <SettingsSaveButtons />
    </Stack>
  );

  return (
    <Stack spacing={2} sx={{ width: "100%", minHeight: 0 }}>
      <Alert severity="info">{t("arkSettingsUi.notice")}</Alert>
      {settings.running && (
        <Alert severity="warning">{t("configPage.lockedWhileRunning")}</Alert>
      )}
      <ScrollPanel
        padding={0}
        minHeight={320}
        header={
          <LoadingSkeleton loading={settings.loading} fullWidth>
            {header}
          </LoadingSkeleton>
        }
      >
        {settings.loading ? (
          skeletonRows(
            <SettingsGroupHeader
              group="rates"
              count={12}
              expanded={false}
              onToggle={noop}
            />,
            10,
          )
        ) : groups.searching && groups.groups.length === 0 ? (
          <Typography variant="body2" sx={{ color: "text.secondary", p: 2 }}>
            {t("arkSettingsUi.noResults", { query: groups.search })}
          </Typography>
        ) : (
          <SettingsList
            groups={groups.groups}
            isExpanded={groups.isExpanded}
            onToggle={groups.toggle}
            resetKey={`${groups.search}|${groups.fileFilter}`}
            showSource={groups.fileFilter === "all"}
          />
        )}
      </ScrollPanel>
    </Stack>
  );
}

// Sans props : en memo, un changement d'onglet de la page ne le re-rend pas.
export default memo(SettingsTab);
