import {
  Chip,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useTranslation } from "react-i18next";
import type { ArkServerApiInfo, ArkServerApiPlugin } from "@shared/types";
import { formatDate } from "../../../../../../utils/format";
import { ARK_CHIP_SX } from "../../../../components/chipSx";

const STATE_COLORS = {
  loaded: "success",
  failed: "error",
  pending: "default",
  unknown: "default",
} as const;

function PluginState({ plugin }: { plugin: ArkServerApiPlugin }) {
  const { t } = useTranslation();
  const label =
    plugin.state === "failed" && plugin.errorCode !== null
      ? t("arkEssentials.serverApi.failedCode", { code: plugin.errorCode })
      : t(`arkEssentials.serverApi.states.${plugin.state}`);
  return (
    <Chip
      label={label}
      size="small"
      color={STATE_COLORS[plugin.state]}
      variant={
        plugin.state === "loaded" || plugin.state === "failed"
          ? "filled"
          : "outlined"
      }
      sx={{ ...ARK_CHIP_SX, display: "flex", ml: "auto" }}
    />
  );
}

/**
 * Plugins de `ArkApi/Plugins` avec leur état au dernier lancement par
 * ServerAPI (lu dans son log par le main).
 */
export default function ServerApiPlugins({
  info,
  onRefresh,
}: {
  info: ArkServerApiInfo;
  onRefresh: () => void;
}) {
  const { t, i18n } = useTranslation();
  const lastRun =
    info.lastRunAt === null
      ? t("arkEssentials.serverApi.neverRun")
      : t("arkEssentials.serverApi.lastRun", {
          date: formatDate(info.lastRunAt, i18n.language),
          version: info.apiVersion ?? "?",
        });

  return (
    <Stack spacing={1}>
      <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
        <Stack sx={{ minWidth: 0 }}>
          <Typography variant="body2">
            {t("arkEssentials.serverApi.plugins")}
          </Typography>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {lastRun}
          </Typography>
        </Stack>
        <Tooltip title={t("arkEssentials.serverApi.refresh")}>
          <IconButton
            size="small"
            onClick={onRefresh}
            aria-label={t("arkEssentials.serverApi.refresh")}
            sx={{ ml: "auto" }}
          >
            <RefreshIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
      {info.plugins.length === 0 ? (
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {t("arkEssentials.serverApi.noPlugins")}
        </Typography>
      ) : (
        <Stack divider={<Divider flexItem />}>
          {info.plugins.map((plugin) => (
            <Stack
              key={plugin.folder}
              direction="row"
              useFlexGap
              sx={{ alignItems: "center", gap: 1, py: 0.75, flexWrap: "wrap" }}
            >
              <Typography variant="body2">{plugin.name}</Typography>
              {plugin.version && (
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  {t("arkEssentials.serverApi.version", {
                    version: plugin.version,
                  })}
                </Typography>
              )}
              <PluginState plugin={plugin} />
            </Stack>
          ))}
        </Stack>
      )}
      {info.plugins.some((plugin) => plugin.state === "pending") && (
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {t("arkEssentials.serverApi.pendingNote")}
        </Typography>
      )}
    </Stack>
  );
}
