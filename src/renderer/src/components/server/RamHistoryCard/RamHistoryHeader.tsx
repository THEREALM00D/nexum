import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { RamHistory } from "@shared/types";
import { formatDuration } from "../../../utils/format";
import SectionTitle from "../../common/SectionTitle";
import { DAY_MS } from "./chartScale";
import type { RamFormat } from "./useRamFormat";

function Value({ children }: { children: ReactNode }) {
  return (
    <Typography
      variant="code"
      component="span"
      sx={{ color: "text.primary", whiteSpace: "nowrap" }}
    >
      {children}
    </Typography>
  );
}

/** Titre, période, pic et moyenne, limite de RAM (légende de sa ligne). */
export default function RamHistoryHeader({
  history,
  stopped,
  limitGb,
  ramFormat,
}: {
  history: RamHistory;
  stopped: boolean;
  limitGb: number;
  ramFormat: RamFormat;
}) {
  const { t, i18n } = useTranslation();
  const { startedAt, lastAt, restarts, points } = history;
  const start = ramFormat.time(startedAt);
  const duration = formatDuration(
    (lastAt - startedAt) / 1000,
    i18n.resolvedLanguage ?? "fr",
  );

  const startInTitle = restarts.length > 0 || history.truncated;
  const title = stopped
    ? t("ramHistory.lastRun")
    : startInTitle
      ? t("ramHistory.sinceTime", { time: start })
      : t("ramHistory.sinceStart");
  const details = [
    stopped
      ? t("ramHistory.period", {
          start,
          end: ramFormat.time(lastAt),
          duration,
        })
      : lastAt - startedAt > DAY_MS &&
        (startInTitle
          ? duration
          : t("ramHistory.longRun", { start, duration })),
    restarts.length > 0 && t("ramHistory.restarts", { count: restarts.length }),
  ].filter(Boolean);

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: "8px 24px",
      }}
    >
      <SectionTitle>{title}</SectionTitle>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "6px 20px",
          typography: "body2",
          color: "text.secondary",
        }}
      >
        {details.length > 0 && <span>{details.join(" · ")}</span>}
        {points.length > 0 && (
          <span>
            {t("ramHistory.peak")}{" "}
            <Value>{ramFormat.ram(history.peakGb)}</Value>
            {" · "}
            {t("ramHistory.average")}{" "}
            <Value>{ramFormat.ram(history.averageGb)}</Value>
          </span>
        )}
        {limitGb > 0 && (
          <Box
            component="span"
            sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}
          >
            <Box
              component="span"
              aria-hidden
              sx={{
                width: 22,
                borderTop: "2px dashed",
                borderColor: "warning.main",
              }}
            />
            {t("ramHistory.limit")}
            <Value>{ramFormat.wholeGb(limitGb)}</Value>
          </Box>
        )}
      </Box>
    </Box>
  );
}
