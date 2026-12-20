import { Alert, Button, Paper, Stack, Typography } from "@mui/material";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { useTranslation } from "react-i18next";
import type { ExistingFirewallRule } from "@shared/types";
import { SkeletonChildren } from "../common/LoadingSkeleton";
import SectionTitle from "../common/SectionTitle";
import ExistingRuleList from "./ExistingRuleList";
import OtherCopiesSection from "./OtherCopiesSection";
import ReplaceRulesDialog from "./ReplaceRulesDialog";
import { useExistingRules } from "./useExistingRules";
import type { NamedRulesFirewall } from "./useNamedRulesFirewall";

// Cas courant, affiché en skeleton pendant la première lecture : la règle que
// Windows crée pour le programme au premier démarrage du serveur.
const PLACEHOLDER: ExistingFirewallRule = {
  ids: ["tcp", "udp"],
  name: "Dedicated server",
  action: "allow",
  enabled: true,
  protocols: ["TCP", "UDP"],
  ports: "",
  program: "C:\\servers\\game\\server.exe",
  programMissing: false,
  limitedProfiles: null,
  addressLimited: false,
  blocksServer: false,
  opensOtherPorts: false,
  otherServers: [],
  preselected: false,
};

/**
 * Règles de Windows que Nexum n'a pas créées, pour ce serveur puis pour les
 * autres copies du jeu : à garder, ou à remplacer par celles de Nexum.
 */
export default function ExistingRules({
  firewall,
}: {
  firewall: NamedRulesFirewall;
}) {
  const { t } = useTranslation();
  const { existing, loading } = firewall;
  const rules = useExistingRules(firewall);
  const firstLoading = loading && existing === null;
  const disabled = loading || rules.working;
  const serverRules = firstLoading ? [PLACEHOLDER] : rules.serverRules;

  return (
    <Paper sx={{ p: 2.5 }}>
      <SectionTitle sx={{ mb: 2 }}>{t("existingRules.title")}</SectionTitle>
      <Stack spacing={2}>
        {serverRules.length === 0 ? (
          <Typography variant="caption" sx={{ color: "text.disabled" }}>
            {t(existing ? "existingRules.none" : "existingRules.scanFailed")}
          </Typography>
        ) : (
          <SkeletonChildren loading={firstLoading}>
            {serverRules.some((rule) => rule.blocksServer) ? (
              <Alert severity="warning">
                {t("existingRules.blockedAlert")}
              </Alert>
            ) : (
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {t("existingRules.intro")}
              </Typography>
            )}
            <ExistingRuleList
              rules={serverRules}
              selected={rules.selected}
              disabled={disabled}
              onToggle={rules.toggle}
            />
            <Button
              size="small"
              variant="outlined"
              startIcon={<SwapHorizIcon />}
              disabled={disabled || rules.selectedServerRules.length === 0}
              onClick={() =>
                rules.setPending({
                  mode: "replace",
                  rules: rules.selectedServerRules,
                })
              }
              sx={{ alignSelf: "flex-start" }}
            >
              {t("existingRules.replace")}
            </Button>
          </SkeletonChildren>
        )}
        {rules.otherCopies.length > 0 && (
          <OtherCopiesSection
            rules={rules.otherCopies}
            selected={rules.selected}
            selectedCount={rules.selectedCopies.length}
            disabled={disabled}
            onToggle={rules.toggle}
            onSelectMissing={rules.selectMissing}
            onDelete={() =>
              rules.setPending({ mode: "delete", rules: rules.selectedCopies })
            }
          />
        )}
      </Stack>
      <ReplaceRulesDialog
        pending={rules.pending}
        rulesToCreate={rules.rulesToCreate}
        isAdmin={firewall.isAdmin === true}
        working={rules.working}
        onClose={() => rules.setPending(null)}
        onConfirm={rules.confirm}
      />
    </Paper>
  );
}
