import { Box, Paper, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { isToday } from "date-fns";
import type { RamHistory } from "@shared/types";
import { useServer } from "../../../context/ServerContext";
import LoadingSkeleton from "../../common/LoadingSkeleton";
import StatusDot from "../../common/StatusDot";
import { useRamHistory } from "../hooks/useRamHistory";
import { DAY_MS } from "./chartScale";
import RamChart from "./RamChart";
import RamHistoryHeader from "./RamHistoryHeader";
import { useRamFormat } from "./useRamFormat";

// Forme de la carte sous le skeleton, le temps de lire l'historique.
const PLACEHOLDER: RamHistory = {
  startedAt: 0,
  lastAt: 0,
  points: [],
  restarts: [],
  truncated: false,
  peakGb: 0,
  averageGb: 0,
};

/**
 * RAM du serveur depuis son démarrage, ou pendant sa dernière session s'il
 * est arrêté. Arrêté et jamais mesuré : pas de carte.
 */
export default function RamHistoryCard() {
  const { t } = useTranslation();
  const { state } = useServer();
  const { status, activeServerId, servers } = state;
  const stopped = status === "stopped" || status === "crashed";
  const history = useRamHistory(activeServerId, status);
  const shown = history ?? PLACEHOLDER;
  const limitGb =
    servers.find((server) => server.id === activeServerId)?.ramLimitGb ?? 0;
  const ramFormat = useRamFormat(
    shown.lastAt - shown.startedAt > DAY_MS || !isToday(shown.startedAt),
  );
  const lastRestart = shown.restarts.at(-1);

  if (!history && (stopped || history === null)) return null;
  const waiting = shown.points.length === 0;

  return (
    <LoadingSkeleton loading={history === undefined} fullWidth>
      <Paper sx={{ p: 2.5 }}>
        <Stack spacing={2}>
          <RamHistoryHeader
            history={shown}
            stopped={stopped}
            limitGb={limitGb}
            ramFormat={ramFormat}
          />
          <Box
            role="img"
            aria-label={
              waiting
                ? t("ramHistory.waiting")
                : [
                    t("ramHistory.chartLabel", {
                      start: ramFormat.time(shown.startedAt),
                      end: ramFormat.time(shown.lastAt),
                      peak: ramFormat.ram(shown.peakGb),
                      average: ramFormat.ram(shown.averageGb),
                    }),
                    lastRestart &&
                      `${ramFormat.time(lastRestart.at)} : ${t(`ramHistory.cause.${lastRestart.cause}`)}`,
                  ]
                    .filter(Boolean)
                    .join(". ")
            }
            sx={{ position: "relative" }}
          >
            <RamChart
              history={shown}
              stopped={stopped}
              limitGb={limitGb}
              ramFormat={ramFormat}
            />
            {waiting && (
              <Stack
                direction="row"
                spacing={1.25}
                sx={{
                  position: "absolute",
                  inset: 0,
                  alignItems: "center",
                  justifyContent: "center",
                  color: "text.secondary",
                }}
              >
                <StatusDot status={status} />
                <Typography variant="body2">
                  {t("ramHistory.waiting")}
                </Typography>
              </Stack>
            )}
          </Box>
        </Stack>
      </Paper>
    </LoadingSkeleton>
  );
}
