import { Box, Chip, IconButton, Switch, Tooltip } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { useTranslation } from "react-i18next";
import type { ArmaReforgerListedMod } from "@shared/types";
import { ARMA_REFORGER_WORKSHOP_URL } from "@shared/armaReforgerConfig";
import ModRow from "../../../../../components/mods/ModRow";
import { useFormatSize } from "../../../../../hooks/useFormatSize";
import { ROW_CHIP_SX, ROW_DELETE_ICON_SX } from "../../../../../theme";
import ModVersionSelect from "./ModVersionSelect";
import ModDependencies from "./ModDependencies";

interface Props {
  mod: ArmaReforgerListedMod;
  disabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  onVersionChange: (version: string | null) => void;
  onRemove: () => void;
}

// Un mod de la liste : fiche du Workshop, version téléchargée, puces de mise
// à jour, actions, puis ses dépendances repliées. Sert aussi aux skeletons.
export default function ListedModRow({
  mod,
  disabled,
  onEnabledChange,
  onVersionChange,
  onRemove,
}: Props) {
  const { t } = useTranslation();
  const formatSize = useFormatSize();
  const { workshop } = mod;
  const name = workshop?.name || mod.name || mod.modId;
  // Version que le serveur prendra au prochain démarrage.
  const target = mod.version ?? workshop?.version ?? null;
  const updateAtStart =
    mod.enabled &&
    mod.downloadedVersion !== null &&
    target !== null &&
    mod.downloadedVersion !== target;
  const pinnedBehind =
    mod.version !== null &&
    workshop !== null &&
    mod.version !== workshop.version;
  const details = [
    workshop?.author
      ? t("armaReforgerMods.list.by", { author: workshop.author })
      : null,
    t("armaReforgerMods.list.id", { id: mod.modId }),
    workshop
      ? formatSize(workshop.size)
      : mod.notOnWorkshop
        ? null
        : t("armaReforgerMods.list.noWorkshop"),
    mod.downloadedVersion
      ? t("armaReforgerMods.list.downloaded", {
          version: mod.downloadedVersion,
        })
      : t("armaReforgerMods.list.notDownloaded"),
    workshop?.scenarios.length
      ? t("armaReforgerMods.list.scenarios", {
          count: workshop.scenarios.length,
        })
      : null,
  ].filter(Boolean);
  const enabledLabel = t(
    mod.enabled
      ? "armaReforgerMods.list.enabled"
      : "armaReforgerMods.list.disabled",
  );
  const open = t("armaReforgerMods.list.open");
  const remove = t("armaReforgerMods.list.remove");

  return (
    <Box>
      <ModRow
        logoUrl={workshop?.previewUrl}
        name={name}
        dimmed={!mod.enabled}
        details={details.join(" — ")}
        chips={
          <>
            {mod.notOnWorkshop && (
              <Tooltip
                title={t("armaReforgerMods.list.notOnWorkshopHint")}
                describeChild
              >
                <Chip
                  label={t("armaReforgerMods.list.notOnWorkshop")}
                  size="small"
                  color="error"
                  sx={ROW_CHIP_SX}
                />
              </Tooltip>
            )}
            {pinnedBehind && (
              <Tooltip
                title={t("armaReforgerMods.list.updateAvailableHint")}
                describeChild
              >
                <Chip
                  label={t("armaReforgerMods.list.updateAvailable", {
                    version: workshop?.version,
                  })}
                  size="small"
                  color="warning"
                  sx={ROW_CHIP_SX}
                />
              </Tooltip>
            )}
            {updateAtStart && (
              <Tooltip
                title={t("armaReforgerMods.list.updateAtStartHint", {
                  downloaded: mod.downloadedVersion,
                  version: target,
                })}
                describeChild
              >
                <Chip
                  label={t("armaReforgerMods.list.updateAtStart")}
                  size="small"
                  color="info"
                  variant="outlined"
                  sx={ROW_CHIP_SX}
                />
              </Tooltip>
            )}
          </>
        }
        actions={
          <>
            <ModVersionSelect
              mod={mod}
              disabled={disabled}
              onChange={onVersionChange}
            />
            <Tooltip title={enabledLabel}>
              <Switch
                checked={mod.enabled}
                disabled={disabled}
                onChange={(_, checked) => onEnabledChange(checked)}
                slotProps={{ input: { "aria-label": enabledLabel } }}
              />
            </Tooltip>
            <Tooltip title={open}>
              <IconButton
                size="small"
                aria-label={open}
                onClick={() =>
                  void window.api.shell.openExternal(
                    `${ARMA_REFORGER_WORKSHOP_URL}/${mod.modId}`,
                  )
                }
              >
                <OpenInNewIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title={remove}>
              <span>
                <IconButton
                  size="small"
                  aria-label={remove}
                  sx={ROW_DELETE_ICON_SX}
                  disabled={disabled}
                  onClick={onRemove}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </>
        }
      />
      <ModDependencies dependencies={workshop?.dependencies ?? []} />
    </Box>
  );
}
