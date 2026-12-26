import { Box } from "@mui/material";
import { ChartsReferenceLine } from "@mui/x-charts/ChartsReferenceLine";
import { useDrawingArea, useXScale } from "@mui/x-charts/hooks";
import { useTranslation } from "react-i18next";
import type { RamRestart } from "@shared/types";
import { NEXUM } from "../../../theme";

const LABEL_GAP = 8;

/**
 * Un trait par redémarrage de Nexum. Libellé sur le dernier seulement (ils
 * se chevaucheraient), les autres au survol ; du côté où il y a la place.
 */
export default function RestartMarkers({
  restarts,
}: {
  restarts: RamRestart[];
}) {
  const { t } = useTranslation();
  const area = useDrawingArea();
  const xScale = useXScale();
  const last = restarts.at(-1);
  if (!last) return null;

  const position = Number(xScale(last.at) ?? area.left);
  const roomBefore = position - area.left;
  const roomAfter = area.left + area.width - position;
  const before = roomBefore >= roomAfter;

  return (
    <>
      {restarts.map((restart) => (
        <ChartsReferenceLine
          key={restart.at}
          x={restart.at}
          lineStyle={{ stroke: NEXUM.steel, strokeDasharray: "4 3" }}
        />
      ))}
      {/* HTML dans le SVG : le texte est coupé par « … » faute de place */}
      <foreignObject
        x={before ? area.left : position + LABEL_GAP}
        y={area.top + 6}
        width={Math.max(0, (before ? roomBefore : roomAfter) - LABEL_GAP)}
        height={28}
        style={{ pointerEvents: "none" }}
      >
        <Box sx={{ display: "flex", justifyContent: before ? "end" : "start" }}>
          <Box
            sx={{
              typography: "caption",
              color: "text.primary",
              bgcolor: NEXUM.raised,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 0.75,
              px: 1,
              py: 0.25,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {t(`ramHistory.cause.${last.cause}`)}
          </Box>
        </Box>
      </foreignObject>
    </>
  );
}
