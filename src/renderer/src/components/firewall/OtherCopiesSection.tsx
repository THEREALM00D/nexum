import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  Stack,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "react-i18next";
import type { ExistingFirewallRule } from "@shared/types";
import ExistingRuleList from "./ExistingRuleList";

interface Props {
  rules: ExistingFirewallRule[];
  selected: Set<string>;
  selectedCount: number;
  disabled: boolean;
  onToggle: (rule: ExistingFirewallRule) => void;
  onSelectMissing: () => void;
  onDelete: () => void;
}

/** Règles du même jeu dans d'autres dossiers : repliées, rien de coché. */
export default function OtherCopiesSection({
  rules,
  selected,
  selectedCount,
  disabled,
  onToggle,
  onSelectMissing,
  onDelete,
}: Props) {
  const { t } = useTranslation();
  return (
    <Accordion
      disableGutters
      variant="outlined"
      slotProps={{ transition: { unmountOnExit: true } }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="body2">
          {t("existingRules.otherCopies")} ({rules.length})
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Stack spacing={2}>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {t("existingRules.otherCopiesHelp")}
          </Typography>
          <ExistingRuleList
            rules={rules}
            selected={selected}
            disabled={disabled}
            onToggle={onToggle}
          />
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{ flexWrap: "wrap" }}
          >
            <Button
              size="small"
              variant="outlined"
              color="error"
              disabled={disabled || selectedCount === 0}
              onClick={onDelete}
            >
              {t("existingRules.delete")}
            </Button>
            {rules.some((rule) => rule.programMissing) && (
              <Button
                size="small"
                color="inherit"
                disabled={disabled}
                onClick={onSelectMissing}
              >
                {t("existingRules.selectMissing")}
              </Button>
            )}
          </Stack>
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}
