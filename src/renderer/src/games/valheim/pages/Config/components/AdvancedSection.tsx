import { TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ValheimLaunchConfig } from "@shared/types";
import Section from "../../../../../components/common/Section";
import LaunchArgumentsField from "../../../../../components/launchArguments/LaunchArgumentsField";

export default function AdvancedSection({
  config,
  onChange,
  loading,
}: {
  config: ValheimLaunchConfig;
  loading: boolean;
  onChange: (patch: Partial<ValheimLaunchConfig>) => void;
}) {
  const { t } = useTranslation();
  return (
    <Section label={t("valheimConfig.sections.advanced")} loading={loading}>
      <TextField
        label={t("valheimConfig.fields.logFile.label")}
        helperText={t("valheimConfig.fields.logFile.description")}
        value={config.logFile}
        onChange={(e) => onChange({ logFile: e.target.value })}
        // Rempli, Valheim n'envoie plus rien à Nexum : avertissement visible.
        slotProps={{
          formHelperText: {
            sx: config.logFile ? { color: "warning.main" } : undefined,
          },
        }}
        size="small"
        fullWidth
      />
      <LaunchArgumentsField
        gameType="valheim"
        label={t("valheimConfig.fields.launchArguments.label")}
        description={t("valheimConfig.fields.launchArguments.description")}
        value={config.launchArguments}
        onChange={(launchArguments) => onChange({ launchArguments })}
      />
    </Section>
  );
}
