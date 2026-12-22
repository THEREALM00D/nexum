import { Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ValheimModConfigFile } from "@shared/types";
import type { CfgEntry } from "../utils/cfgParser";
import ModConfigFileRow from "../../../../../components/mods/ModConfigFileRow";

// Paramètres trouvés affichés sous le nom du fichier ; le reste est compté.
const MAX_SHOWN_MATCHES = 3;

interface Props {
  file: ValheimModConfigFile;
  /** Paramètres qui correspondent à la recherche (vide : nom seul). */
  matches: CfgEntry[];
  locale: string;
  onOpen: () => void;
}

export default function ConfigFileRow({
  file,
  matches,
  locale,
  onOpen,
}: Props) {
  const { t } = useTranslation();
  const hidden = matches.length - MAX_SHOWN_MATCHES;
  return (
    <ModConfigFileRow
      name={file.name}
      size={file.size}
      mtime={file.mtime}
      locale={locale}
      editLabel={t("valheimMods.configs.edit")}
      onOpen={onOpen}
    >
      {matches.slice(0, MAX_SHOWN_MATCHES).map((entry, index) => (
        <Typography
          key={entry.lineIndex}
          variant="caption"
          component="div"
          sx={{ color: "text.secondary", pl: 1 }}
          noWrap
        >
          {entry.section ? `${entry.section} › ${entry.key}` : entry.key}
          {index === MAX_SHOWN_MATCHES - 1 &&
            hidden > 0 &&
            ` ${t("valheimMods.configs.moreMatches", { count: hidden })}`}
        </Typography>
      ))}
    </ModConfigFileRow>
  );
}
