import { useMemo } from "react";
import { ChartsReferenceLine } from "@mui/x-charts/ChartsReferenceLine";
import { LineChart, lineClasses } from "@mui/x-charts/LineChart";
import { typographyStyle } from "@shared/design/tokens";
import type { RamHistory } from "@shared/types";
import { FONT_MONO, NEXUM } from "../../../theme";
import { ramTicks, timeTicks } from "./chartScale";
import RamTooltip from "./RamTooltip";
import RestartMarkers from "./RestartMarkers";
import type { RamFormat } from "./useRamFormat";

const PLOT_HEIGHT = 180;
const X_AXIS_HEIGHT = 24;
/** Demi-libellé de la fin de l'axe (« 16:07 », « jeu. 16:07 »), centré sous le bord. */
const RIGHT_MARGIN = 18;
const RIGHT_MARGIN_WITH_DAY = 36;
const TICK_LABEL = {
  fontFamily: FONT_MONO,
  fontSize: typographyStyle("micro").fontSize,
  fill: NEXUM.steel,
};

interface ChartPoint {
  at: number;
  /** null : coupure de la courbe à l'heure d'un redémarrage. */
  ramGb: number | null;
}

export default function RamChart({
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
  const { points, restarts, startedAt } = history;
  const endAt = Math.max(history.lastAt, startedAt + 60_000);
  const waiting = points.length === 0;
  const chartPoints = useMemo<ChartPoint[]>(
    () =>
      [
        ...points,
        ...restarts.map((restart) => ({ at: restart.at, ramGb: null })),
      ].sort((first, second) => first.at - second.at),
    [points, restarts],
  );
  const yTicks = ramTicks(Math.max(history.peakGb, limitGb));
  // Un point seul entre deux coupures n'a pas de trait : on le dessine.
  const isAlone = (index: number) =>
    (chartPoints[index - 1]?.ramGb ?? null) === null &&
    (chartPoints[index + 1]?.ramGb ?? null) === null;

  return (
    <LineChart
      height={PLOT_HEIGHT + X_AXIS_HEIGHT + 8}
      margin={{
        top: 8,
        right: ramFormat.withDay ? RIGHT_MARGIN_WITH_DAY : RIGHT_MARGIN,
        bottom: 0,
        left: 0,
      }}
      skipAnimation
      hideLegend
      disableKeyboardNavigation
      localeText={{ noData: "" }}
      grid={{ horizontal: true }}
      axisHighlight={{ x: waiting ? "none" : "line" }}
      slotProps={{
        tooltip: { trigger: "none" },
      }}
      xAxis={[
        {
          data: chartPoints.map((point) => point.at),
          scaleType: "linear",
          min: startedAt,
          max: endAt,
          domainLimit: "strict",
          height: X_AXIS_HEIGHT,
          tickInterval: waiting
            ? []
            : timeTicks(startedAt, endAt, ramFormat.withDay),
          tickLabelInterval: () => true,
          tickLabelStyle: TICK_LABEL,
          valueFormatter: ramFormat.time,
          disableLine: true,
          disableTicks: true,
        },
      ]}
      yAxis={[
        {
          min: 0,
          max: yTicks.at(-1),
          domainLimit: "strict",
          width: 48,
          tickInterval: yTicks,
          tickLabelInterval: () => true,
          tickLabelStyle: TICK_LABEL,
          valueFormatter: ramFormat.wholeGb,
          disableLine: true,
          disableTicks: true,
        },
      ]}
      series={[
        {
          data: chartPoints.map((point) => point.ramGb),
          area: true,
          curve: "linear",
          color: stopped ? NEXUM.steel : NEXUM.signal,
          showMark: ({ index }) => isAlone(index),
        },
      ]}
      sx={{
        [`& .${lineClasses.area}`]: { fillOpacity: 0.12 },
        [`& .${lineClasses.line}`]: { strokeWidth: 2 },
      }}
    >
      {limitGb > 0 && (
        <ChartsReferenceLine
          y={limitGb}
          lineStyle={{
            stroke: NEXUM.alert,
            strokeWidth: 2,
            strokeDasharray: "6 4",
          }}
        />
      )}
      <RestartMarkers restarts={restarts} />
      {!waiting && <RamTooltip restarts={restarts} ramFormat={ramFormat} />}
    </LineChart>
  );
}
