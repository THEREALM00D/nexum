import { Button, IconButton, Tooltip } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CheckIcon from "@mui/icons-material/Check";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { useTranslation } from "react-i18next";
import type { ArmaReforgerModSearchResult } from "@shared/types";
import { ARMA_REFORGER_WORKSHOP_URL } from "@shared/armaReforgerConfig";
import ModRow from "../../../../../components/mods/ModRow";
import { useFormatSize } from "../../../../../hooks/useFormatSize";

interface Props {
  mod: ArmaReforgerModSearchResult;
  /** Déjà dans la liste du serveur (active ou désactivé). */
  added: boolean;
  disabled: boolean;
  onAdd: (id: string) => void;
}

// Un résultat de Parcourir : fiche du Workshop et bouton Ajouter.
export default function BrowseModRow({ mod, added, disabled, onAdd }: Props) {
  const { t, i18n } = useTranslation();
  const formatSize = useFormatSize();
  const open = t("armaReforgerMods.list.open");
  const details = [
    mod.author ? t("armaReforgerMods.list.by", { author: mod.author }) : null,
    mod.version,
    formatSize(mod.size),
    t("armaReforgerMods.browse.subscribers", {
      count: mod.subscribers,
      formatted: mod.subscribers.toLocaleString(i18n.resolvedLanguage),
    }),
    mod.ratingCount > 0
      ? t("armaReforgerMods.browse.rating", {
          percent: mod.rating.toLocaleString(i18n.resolvedLanguage, {
            style: "percent",
          }),
          ratings: mod.ratingCount.toLocaleString(i18n.resolvedLanguage),
        })
      : null,
  ].filter(Boolean);

  return (
    <ModRow
      logoUrl={mod.previewUrl}
      name={mod.name}
      details={details.join(" — ")}
      summary={mod.summary}
      actions={
        <>
          <Tooltip title={open}>
            <IconButton
              size="small"
              aria-label={open}
              onClick={() =>
                void window.api.shell.openExternal(
                  `${ARMA_REFORGER_WORKSHOP_URL}/${mod.id}`,
                )
              }
            >
              <OpenInNewIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Button
            size="small"
            variant={added ? "text" : "outlined"}
            startIcon={added ? <CheckIcon /> : <AddIcon />}
            disabled={added || disabled}
            onClick={() => onAdd(mod.id)}
          >
            {added
              ? t("armaReforgerMods.browse.added")
              : t("armaReforgerMods.browse.add")}
          </Button>
        </>
      }
    />
  );
}
