import { Box, Typography } from "@mui/material";
import {
  ChartsTooltipContainer,
  useAxesTooltip,
} from "@mui/x-charts/ChartsTooltip";
import { useXScale } from "@mui/x-charts/hooks";
import { useTranslation } from "react-i18next";
import type { RamRestart } from "@shared/types";
import { NEXUM } from "../../../theme";
import type { RamFormat } from "./useRamFormat";

/** Distance au trait d'un redémarrage pour en lire la cause. */
const RESTART_HOVER_PX = 6;

function TooltipContent({
  restarts,
  ramFormat,
}: {
  restarts: RamRestart[];
  ramFormat: RamFormat;
}) {
  const { t } = useTranslation();
  const xScale = useXScale();
  const axis = useAxesTooltip<"line">({ directions: ["x"] })?.[0];
  if (!axis) return null;
  const hoveredAt = Number(axis.axisValue);
  const position = (at: number) => Number(xScale(at) ?? 0);
  // En pixels : sur une longue session, une lecture fait moins d'un pixel.
  const restart = restarts.findLast(
    (candidate) =>
      Math.abs(position(candidate.at) - position(hoveredAt)) <=
      RESTART_HOVER_PX,
  );
  const at = restart?.at ?? hoveredAt;
  const ramGb = axis.seriesItems[0]?.value;

  return (
    <Box
      sx={{
        px: 1.25,
        py: 0.75,
        borderRadius: 1,
        bgcolor: NEXUM.raised,
        border: "1px solid",
        borderColor: "divider",
        boxShadow: 6,
      }}
    >
      <Typography variant="caption" sx={{ color: "text.secondary" }}>
        {ramFormat.time(at)}
        {" · "}
        {restart ? (
          t(`ramHistory.cause.${restart.cause}`)
        ) : (
          <Typography
            variant="code"
            component="span"
            sx={{ color: "text.primary" }}
          >
            {typeof ramGb === "number" ? ramFormat.ram(ramGb) : "—"}
          </Typography>
        )}
      </Typography>
    </Box>
  );
}

/** Heure et RAM au survol, ou la cause sur le repère d'un redémarrage. */
export default function RamTooltip(props: {
  restarts: RamRestart[];
  ramFormat: RamFormat;
}) {
  return (
    <ChartsTooltipContainer trigger="axis">
      <TooltipContent {...props} />
    </ChartsTooltipContainer>
  );
}
