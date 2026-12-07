import { Box, IconButton, Tooltip } from "@mui/material";
import UndoIcon from "@mui/icons-material/Undo";
import { useTranslation } from "react-i18next";
import {
  launchArgumentsFromJson,
  launchArgumentsToJson,
} from "@shared/launchArgumentsConvert";
import LaunchArgumentsField from "../../../../../components/launchArguments/LaunchArgumentsField";
import { useArkSettingsDraft } from "../settings/ArkSettingsContext";
import type { SettingItem } from "../settings/hooks/useSettingsGroups";

/**
 * Arguments de lancement dans l'onglet Essentiels : lignes perso en JSON
 * dans le brouillon commun (un seul champ, `nexum:launchArguments`), avec la
 * marque « modifié » des autres lignes et l'annulation de la modification.
 */
export default function LaunchArgumentsEntry({ item }: { item: SettingItem }) {
  const { t } = useTranslation();
  const settings = useArkSettingsDraft();
  const edited = settings.isEdited(item.id);
  const disabled = settings.locked || settings.saving;

  return (
    <Box sx={{ py: 1.5 }}>
      <LaunchArgumentsField
        gameType="ark"
        label={item.label}
        description={item.description}
        value={launchArgumentsFromJson(settings.valueOf(item.id))}
        onChange={(next) =>
          settings.setValue(item.id, launchArgumentsToJson(next))
        }
        disabled={disabled}
        before={
          <Box
            aria-hidden
            sx={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              flexShrink: 0,
              bgcolor: edited ? "warning.main" : "transparent",
            }}
          />
        }
        after={
          <Tooltip title={t("launchArgs.revert")}>
            <span>
              <IconButton
                size="small"
                aria-label={t("launchArgs.revert")}
                disabled={disabled || !edited}
                onClick={() => settings.revert(item.id)}
              >
                <UndoIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        }
      />
    </Box>
  );
}
