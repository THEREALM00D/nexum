import {
  Button,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableContainer,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
} from "@mui/material";
import SyncIcon from "@mui/icons-material/Sync";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import { useTranslation } from "react-i18next";
import type { FirewallPortState, FirewallRuleStatus } from "@shared/types";
import { useState } from "react";
import StandardRuleRow from "./StandardRuleRow";
import SectionTitle from "../common/SectionTitle";

const HEAD_SX = {
  color: "text.secondary",
  typography: "overline",
};

interface Props {
  rules: FirewallRuleStatus[];
  /** État réel de chaque port, même ordre ; absent : non lu. */
  ports?: FirewallPortState[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onToggle: (rule: FirewallRuleStatus) => Promise<void>;
  onApplyAll?: () => Promise<void>;
  onRemoveAll?: () => Promise<void>;
}

export default function StandardRules({
  rules,
  ports,
  loading,
  onRefresh,
  onToggle,
  onApplyAll,
  onRemoveAll,
}: Props) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState<string | null>(null);

  const handleToggle = async (rule: FirewallRuleStatus) => {
    setBusy(rule.name);
    await onToggle(rule);
    await onRefresh();
    setBusy(null);
  };

  const handleApplyAll = async () => {
    if (!onApplyAll) return;
    setBusy("all");
    await onApplyAll();
    await onRefresh();
    setBusy(null);
  };

  const handleRemoveAll = async () => {
    if (!onRemoveAll) return;
    setBusy("all");
    await onRemoveAll();
    await onRefresh();
    setBusy(null);
  };

  return (
    <Paper sx={{ p: 2.5 }}>
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}
      >
        <SectionTitle>{t("network.standard.title")}</SectionTitle>
        <Stack direction="row" spacing={1}>
          {onApplyAll && (
            <Tooltip title={t("network.standard.applyAllTooltip")}>
              <span>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={
                    busy === "all" ? (
                      <CircularProgress size={14} color="inherit" />
                    ) : (
                      <SyncIcon />
                    )
                  }
                  disabled={busy !== null}
                  onClick={handleApplyAll}
                >
                  {t("network.standard.applyAll")}
                </Button>
              </span>
            </Tooltip>
          )}
          {onRemoveAll && (
            <Tooltip title={t("network.standard.removeAllTooltip")}>
              <span>
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteSweepIcon />}
                  disabled={busy !== null}
                  onClick={handleRemoveAll}
                >
                  {t("network.standard.removeAll")}
                </Button>
              </span>
            </Tooltip>
          )}
        </Stack>
      </Stack>

      {/* Nombre de règles connu d'avance (lignes à leur hauteur finale),
          mais pas encore leurs ports (config du serveur) ni leur état :
          toutes les cellules passent en skeleton pendant le chargement */}
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={HEAD_SX}>
                {t("network.standard.colRule")}
              </TableCell>
              <TableCell sx={HEAD_SX}>
                {t("network.standard.colPort")}
              </TableCell>
              <TableCell sx={HEAD_SX}>
                {t("network.standard.colProto")}
              </TableCell>
              <TableCell sx={HEAD_SX}>
                {t("network.standard.colState")}
              </TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {rules.map((rule, index) => (
              <StandardRuleRow
                key={rule.name}
                rule={rule}
                port={ports?.[index]}
                loading={loading}
                busy={busy === rule.name}
                disabled={busy !== null}
                onToggle={() => handleToggle(rule)}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
