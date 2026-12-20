import { Chip, Stack, Tooltip, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ExistingFirewallRule } from "@shared/types";
import { FONT_MONO, ROW_CHIP_SX } from "../../theme";

interface RuleChip {
  label: string;
  color?: "error" | "warning";
  help?: string;
}

/** Règle de Windows en lecture : nom, effet, ports et programme. */
export default function ExistingRuleInfo({
  rule,
}: {
  rule: ExistingFirewallRule;
}) {
  const { t } = useTranslation();
  const chips: RuleChip[] = [
    rule.blocksServer
      ? { label: t("existingRules.chips.blocksServer"), color: "error" }
      : { label: t(`existingRules.chips.${rule.action}`) },
  ];
  if (!rule.enabled) chips.push({ label: t("existingRules.chips.disabled") });
  if (rule.ids.length === 0)
    chips.push({
      label: t("existingRules.chips.windowsOnly"),
      help: t("existingRules.chips.windowsOnlyHelp"),
    });
  if (rule.programMissing)
    chips.push({ label: t("existingRules.chips.missing") });
  if (rule.otherServers.length > 0)
    chips.push({
      label: t("existingRules.chips.usedBy", {
        servers: rule.otherServers.join(", "),
      }),
      color: "warning",
    });
  if (rule.limitedProfiles)
    chips.push({
      label: t("existingRules.chips.profiles", {
        profiles: rule.limitedProfiles
          .map((profile) => t(`existingRules.profiles.${profile}`))
          .join(", "),
      }),
      help: t("existingRules.chips.profilesHelp"),
    });
  if (rule.addressLimited)
    chips.push({
      label: t("existingRules.chips.limited"),
      help: t("existingRules.chips.limitedHelp"),
    });

  const details = [
    `${rule.protocols.join(" + ")} ${rule.ports || t("existingRules.allPorts")}`,
    ...(!rule.program && !rule.ports ? [t("existingRules.allPrograms")] : []),
    ...(rule.ids.length > 1
      ? [t("existingRules.ruleCount", { count: rule.ids.length })]
      : []),
  ].join(" · ");

  return (
    <Stack sx={{ flex: 1, minWidth: 0 }}>
      <Stack
        direction="row"
        spacing={0.75}
        useFlexGap
        sx={{ alignItems: "center", flexWrap: "wrap" }}
      >
        <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
          {rule.name}
        </Typography>
        {chips.map(({ label, color, help }) => (
          <Tooltip key={label} title={help ?? ""} describeChild>
            <Chip
              label={label}
              size="small"
              variant="outlined"
              color={color ?? "default"}
              sx={[
                ROW_CHIP_SX,
                color === "error" ? { color: "error.light" } : {},
              ]}
            />
          </Tooltip>
        ))}
      </Stack>
      <Typography variant="caption" sx={{ color: "text.secondary" }}>
        {details}
      </Typography>
      {rule.program && (
        <Tooltip title={rule.program} describeChild>
          <Typography
            variant="caption"
            noWrap
            // Début tronqué : la fin du chemin distingue les copies
            sx={{
              color: "text.secondary",
              fontFamily: FONT_MONO,
              direction: "rtl",
              textAlign: "left",
            }}
          >
            <bdi>{rule.program}</bdi>
          </Typography>
        </Tooltip>
      )}
    </Stack>
  );
}
