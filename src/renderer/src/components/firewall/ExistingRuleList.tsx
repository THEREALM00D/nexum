import { Checkbox, Stack } from "@mui/material";
import type { ExistingFirewallRule } from "@shared/types";
import ExistingRuleInfo from "./ExistingRuleInfo";
import { ROW_LIST_SX } from "../../layout";
import { ruleKey } from "./useExistingRules";

interface Props {
  rules: ExistingFirewallRule[];
  selected: Set<string>;
  disabled: boolean;
  onToggle: (rule: ExistingFirewallRule) => void;
}

export default function ExistingRuleList({
  rules,
  selected,
  disabled,
  onToggle,
}: Props) {
  return (
    <Stack spacing={1} sx={ROW_LIST_SX}>
      {rules.map((rule) => (
        <Stack
          key={ruleKey(rule)}
          component="label"
          direction="row"
          spacing={1}
          sx={{
            alignItems: "flex-start",
            cursor: rule.ids.length > 0 ? "pointer" : "default",
          }}
        >
          <Checkbox
            size="small"
            checked={selected.has(ruleKey(rule))}
            disabled={disabled || rule.ids.length === 0}
            onChange={() => onToggle(rule)}
            sx={{ p: 0.25 }}
          />
          <ExistingRuleInfo rule={rule} />
        </Stack>
      ))}
    </Stack>
  );
}
