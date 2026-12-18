import { Box, Button, Divider, Stack, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import { useTranslation } from "react-i18next";
import type { ArmaReforgerDownloadedMod } from "@shared/types";
import { FONT_MONO } from "../../../../../theme";
import { useFormatSize } from "../../../../../hooks/useFormatSize";
import SectionTitle from "../../../../../components/common/SectionTitle";
import ModRow from "../../../../../components/mods/ModRow";

interface Props {
  /** Lignes affichées (filtrées par la recherche). */
  mods: ArmaReforgerDownloadedMod[];
  /** Tous, pour le titre et l'affichage de la section : la recherche ne
   * change ni le total ni ce que le nettoyage supprime. */
  allMods: ArmaReforgerDownloadedMod[];
  disabled: boolean;
  onAdd: (id: string) => void;
  onClean: () => void;
}

// Mods que le serveur a téléchargés (profile\addons) mais qui ne sont ni
// dans la liste ni la dépendance d'un mod de la liste. Section en bas de la
// liste, dans la même zone qui défile.
export default function DownloadedModsList({
  mods,
  allMods,
  disabled,
  onAdd,
  onClean,
}: Props) {
  const { t } = useTranslation();
  const formatSize = useFormatSize();
  if (allMods.length === 0) return null;
  const total = allMods.reduce((sum, mod) => sum + mod.size, 0);

  return (
    <Box sx={{ mt: 3 }}>
      <Stack
        direction="row"
        useFlexGap
        spacing={2}
        sx={{ alignItems: "flex-start", flexWrap: "wrap", mb: 1 }}
      >
        <Box sx={{ flex: 1, minWidth: 240 }}>
          <SectionTitle>
            {t("armaReforgerMods.downloaded.titleWithSize", {
              count: allMods.length,
              size: formatSize(total),
            })}
          </SectionTitle>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("armaReforgerMods.downloaded.hint")}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          color="inherit"
          size="small"
          startIcon={<CleaningServicesIcon />}
          disabled={disabled}
          onClick={onClean}
        >
          {t("armaReforgerMods.cleanup.open")}
        </Button>
      </Stack>
      <Stack divider={<Divider />}>
        {mods.map((mod) => (
          <ModRow
            key={mod.id}
            name={mod.name || mod.id}
            details={[
              t("armaReforgerMods.list.id", { id: mod.id }),
              t("armaReforgerMods.list.downloaded", { version: mod.version }),
            ].join(" — ")}
            actions={
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Typography
                  variant="caption"
                  sx={{ fontFamily: FONT_MONO, color: "text.secondary" }}
                >
                  {formatSize(mod.size)}
                </Typography>
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  disabled={disabled}
                  onClick={() => onAdd(mod.id)}
                >
                  {t("armaReforgerMods.downloaded.add")}
                </Button>
              </Stack>
            }
          />
        ))}
      </Stack>
    </Box>
  );
}
