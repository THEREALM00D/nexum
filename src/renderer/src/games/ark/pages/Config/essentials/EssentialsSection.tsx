import { useMemo } from "react";
import { Box, Divider, Paper, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { ARK_SETTINGS_BY_ID } from "@shared/arkSettings";
import {
  ESSENTIAL_IDS,
  essentialFieldId,
} from "@shared/arkSettings/essentials";
import LaunchArgumentsEntry from "./LaunchArgumentsEntry";
import SectionTitle from "../../../../../components/common/SectionTitle";
import ComboInput from "../../../../../components/config/ComboInput";
import { useArkSettingsDraft } from "../settings/ArkSettingsContext";
import CatalogSettingRow from "../settings/components/CatalogSettingRow";
import {
  catalogSettingItem,
  essentialFieldItem,
  type SettingItem,
} from "../settings/hooks/useSettingsGroups";
import { MAP_OPTIONS, type EssentialEntry } from "./sections";

const LAUNCH_ARGUMENTS_ID = essentialFieldId("launchArguments");

interface Props {
  group: string;
  entries: EssentialEntry[];
}

/** Une carte de l'onglet Essentiels : ses lignes, dans le brouillon commun. */
export default function EssentialsSection({ group, entries }: Props) {
  const { t, i18n } = useTranslation();
  const settings = useArkSettingsDraft();
  const disabled = settings.locked || settings.saving;

  const items = useMemo(
    () =>
      entries.flatMap((entry): SettingItem[] => {
        if (typeof entry === "string") return [essentialFieldItem(entry, t)];
        const definition = ARK_SETTINGS_BY_ID.get(entry.catalog);
        return definition ? [catalogSettingItem(definition, t)] : [];
      }),
    // La langue change les libellés.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entries, t, i18n.language],
  );

  return (
    <Paper sx={{ p: 2.5 }}>
      <SectionTitle sx={{ mb: 1 }}>
        {t(`arkEssentials.groups.${group}`)}
      </SectionTitle>
      <Stack divider={<Divider flexItem />}>
        {items.map((item) =>
          item.id === LAUNCH_ARGUMENTS_ID ? (
            <LaunchArgumentsEntry key={item.id} item={item} />
          ) : (
            <Box key={item.id}>
              <CatalogSettingRow
                item={item}
                // Carte : liste des cartes connues ou nom d'une carte moddée.
                field={
                  item.id === ESSENTIAL_IDS.map ? (
                    <ComboInput
                      options={MAP_OPTIONS}
                      value={settings.valueOf(item.id)}
                      onChange={(map) => settings.setValue(item.id, map)}
                      ariaLabel={item.label}
                      placeholder={t(
                        `arkConfig.maps.${item.def?.default ?? ""}`,
                      )}
                      disabled={disabled}
                      sx={{ flex: 1, minWidth: 160 }}
                    />
                  ) : undefined
                }
              />
            </Box>
          ),
        )}
      </Stack>
    </Paper>
  );
}
