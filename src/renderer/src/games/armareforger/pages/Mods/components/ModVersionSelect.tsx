import { MenuItem, TextField, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ArmaReforgerListedMod } from "@shared/types";

// Valeur du Select pour « la dernière » (un Select n'accepte pas null).
const LATEST = "latest";

interface Props {
  mod: ArmaReforgerListedMod;
  disabled: boolean;
  onChange: (version: string | null) => void;
}

// Version d'un mod : « Dernière » (mise à jour à chaque démarrage) ou une
// version épinglée parmi celles du Workshop. Sans fiche du Workshop : la
// version déjà épinglée seulement.
export default function ModVersionSelect({ mod, disabled, onChange }: Props) {
  const { t } = useTranslation();
  const versions = [...(mod.workshop?.versions ?? [])];
  if (mod.version && !versions.includes(mod.version)) {
    versions.unshift(mod.version);
  }

  return (
    <Tooltip title={t("armaReforgerMods.list.versionHint")} describeChild>
      <TextField
        select
        size="small"
        label={t("armaReforgerMods.list.version")}
        value={mod.version ?? LATEST}
        disabled={disabled}
        onChange={(event) =>
          onChange(event.target.value === LATEST ? null : event.target.value)
        }
        sx={{ width: 180 }}
      >
        <MenuItem value={LATEST}>
          {mod.workshop
            ? t("armaReforgerMods.list.latest", {
                version: mod.workshop.version,
              })
            : t("armaReforgerMods.list.latestUnknown")}
        </MenuItem>
        {versions.map((version) => (
          <MenuItem key={version} value={version}>
            {version}
          </MenuItem>
        ))}
      </TextField>
    </Tooltip>
  );
}
