import { useTranslation } from "react-i18next";
import Section from "../../../../../components/common/Section";
import FolderField from "../../../../../components/common/FolderField";
import LaunchArgumentsField from "../../../../../components/launchArguments/LaunchArgumentsField";
import type { SectionProps } from "./GeneralSection";

export default function AdvancedSection({
  config,
  onChange,
  loading,
}: SectionProps) {
  const { t } = useTranslation();
  return (
    <Section label={t("enshroudedConfig.sections.advanced")} loading={loading}>
      <FolderField
        label={t("enshroudedConfig.fields.saveDirectory.label")}
        helper={t("enshroudedConfig.fields.saveDirectory.description")}
        value={config.saveDirectory}
        onChange={(saveDirectory) => onChange({ saveDirectory })}
        serverRelative
        keepRelative
        installDirWarning
      />
      <FolderField
        label={t("enshroudedConfig.fields.logDirectory.label")}
        helper={t("enshroudedConfig.fields.logDirectory.description")}
        value={config.logDirectory}
        onChange={(logDirectory) => onChange({ logDirectory })}
        serverRelative
        keepRelative
      />
      <LaunchArgumentsField
        gameType="enshrouded"
        label={t("enshroudedConfig.fields.launchArguments.label")}
        description={t("enshroudedConfig.fields.launchArguments.description")}
        value={config.launchArguments}
        onChange={(launchArguments) => onChange({ launchArguments })}
      />
    </Section>
  );
}
