import { Chip, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useDevInstance } from "./useDevInstance";

// Build QA d'une PR (electron.vite.config.ts) : vide pour le build normal.
const QA_LABEL = import.meta.env.RENDERER_VITE_QA_LABEL ?? "";

interface ChipContent {
  label: string;
  hint: string;
  color: "warning" | "info";
}

/** Puce des instances autres que l'app installée (build QA, développement). */
export default function BuildChip() {
  const { t } = useTranslation();
  const devInstance = useDevInstance();

  let content: ChipContent;
  if (QA_LABEL) {
    content = {
      label: `QA · ${QA_LABEL}`,
      hint: t("common.qaBuild"),
      color: "warning",
    };
  } else if (devInstance?.installedAppData) {
    content = {
      label: t("common.devInstalled"),
      hint: t("common.devInstalledHint", { dir: devInstance.dataDir }),
      color: "warning",
    };
  } else if (devInstance) {
    content = {
      label: t("common.devIsolated"),
      hint: t("common.devIsolatedHint", { dir: devInstance.dataDir }),
      color: "info",
    };
  } else {
    return null;
  }

  return (
    <Tooltip title={content.hint}>
      <Chip
        label={content.label}
        size="small"
        color={content.color}
        variant="outlined"
        sx={{ flexShrink: 0, WebkitAppRegion: "no-drag" }}
      />
    </Tooltip>
  );
}
