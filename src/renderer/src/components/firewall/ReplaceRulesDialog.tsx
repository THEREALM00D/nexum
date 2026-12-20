import { useState } from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { FirewallNamedRule } from "@shared/types";
import SectionTitle from "../common/SectionTitle";
import ExistingRuleInfo from "./ExistingRuleInfo";
import { ruleKey, type PendingRemoval } from "./useExistingRules";

interface Props {
  /** null : dialogue fermé. */
  pending: PendingRemoval | null;
  rulesToCreate: FirewallNamedRule[];
  /** Nexum déjà admin : Windows ne demande aucune confirmation. */
  isAdmin: boolean;
  working: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

/** Liste exacte des règles supprimées (et créées) avant l'invite UAC. */
export default function ReplaceRulesDialog({
  pending,
  rulesToCreate,
  isAdmin,
  working,
  onClose,
  onConfirm,
}: Props) {
  const { t } = useTranslation();
  // Dernier contenu gardé pendant l'animation de fermeture
  const [shown, setShown] = useState(pending);
  if (pending && pending !== shown) setShown(pending);
  const rules = shown?.rules ?? [];
  const replacing = shown?.mode === "replace";

  const otherServers = [...new Set(rules.flatMap((rule) => rule.otherServers))];
  const warnings: string[] = [];
  if (otherServers.length > 0)
    warnings.push(
      t("existingRules.dialog.otherServers", {
        servers: otherServers.join(", "),
      }),
    );
  if (replacing && rules.some((rule) => rule.opensOtherPorts))
    warnings.push(t("existingRules.dialog.otherPorts"));
  if (rules.some((rule) => rule.program && !rule.programMissing))
    warnings.push(
      t(
        replacing
          ? "existingRules.dialog.windowsPrompt"
          : "existingRules.dialog.programsExist",
      ),
    );

  return (
    <Dialog
      open={pending !== null}
      onClose={working ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        {t(
          replacing
            ? "existingRules.dialog.replaceTitle"
            : "existingRules.dialog.deleteTitle",
        )}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {/* Avant la liste : elle peut dépasser la hauteur du dialogue */}
          {warnings.map((warning) => (
            <Alert key={warning} severity="warning">
              {warning}
            </Alert>
          ))}
          <SectionTitle component="h3">
            {t("existingRules.dialog.deleted")}
          </SectionTitle>
          {rules.map((rule) => (
            <ExistingRuleInfo key={ruleKey(rule)} rule={rule} />
          ))}
          {replacing && (
            <>
              <SectionTitle component="h3">
                {t("existingRules.dialog.created")}
              </SectionTitle>
              <Stack>
                {rulesToCreate.map((rule) => (
                  <Typography key={rule.name} variant="body2">
                    {rule.name} · {rule.protocol}
                  </Typography>
                ))}
              </Stack>
            </>
          )}
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {[
              ...(isAdmin ? [] : [t("existingRules.dialog.uac")]),
              t("existingRules.dialog.permanent"),
            ].join(" ")}
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={working} color="inherit">
          {t("existingRules.dialog.cancel")}
        </Button>
        <Button
          variant="contained"
          color="error"
          disabled={working}
          startIcon={
            working ? <CircularProgress size={14} color="inherit" /> : undefined
          }
          onClick={onConfirm}
        >
          {t(
            replacing
              ? "existingRules.dialog.confirmReplace"
              : "existingRules.dialog.confirmDelete",
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
