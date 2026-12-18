import { useState } from "react";
import { Box, Button, Collapse, Typography } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { useTranslation } from "react-i18next";
import type { ArmaReforgerModDependency } from "@shared/types";
import { useFormatSize } from "../../../../../hooks/useFormatSize";

interface Props {
  dependencies: ArmaReforgerModDependency[];
}

// Dépendances d'un mod (liste à plat du Workshop, dépendances des
// dépendances comprises), repliées sous la ligne avec la taille totale.
// Décalées de la largeur du logo de la ligne (ModRow).
export default function ModDependencies({ dependencies }: Props) {
  const { t } = useTranslation();
  const formatSize = useFormatSize();
  const [open, setOpen] = useState(false);
  if (dependencies.length === 0) return null;
  const total = dependencies.reduce(
    (sum, dependency) => sum + dependency.size,
    0,
  );

  return (
    <Box sx={{ pl: 7, pb: 1, mt: -0.75 }}>
      <Button
        size="small"
        color="inherit"
        aria-expanded={open}
        endIcon={open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        onClick={() => setOpen(!open)}
        sx={{ color: "text.secondary", typography: "caption", px: 0.5 }}
      >
        {t("armaReforgerMods.list.dependencies", {
          count: dependencies.length,
          size: formatSize(total),
        })}
      </Button>
      <Collapse in={open} unmountOnExit>
        <Box sx={{ px: 0.5, pt: 0.5 }}>
          <Typography
            variant="caption"
            sx={{ color: "text.secondary", display: "block", mb: 0.5 }}
          >
            {t("armaReforgerMods.list.dependenciesHint")}
          </Typography>
          {dependencies.map((dependency) => (
            <Typography
              key={dependency.id}
              variant="caption"
              sx={{ display: "block" }}
              noWrap
            >
              {dependency.name}
              <Box component="span" sx={{ color: "text.secondary" }}>
                {` — ${dependency.version} — ${formatSize(dependency.size)}`}
              </Box>
            </Typography>
          ))}
        </Box>
      </Collapse>
    </Box>
  );
}
