import {
  Button,
  Chip,
  CircularProgress,
  TableCell,
  TableRow,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { FirewallPortState, FirewallRuleStatus } from "@shared/types";
import RuleStatus from "./RuleStatus";
import LoadingSkeleton from "../common/LoadingSkeleton";
import { FONT_MONO } from "../../theme";

interface Props {
  rule: FirewallRuleStatus;
  port?: FirewallPortState;
  loading: boolean;
  /** Action en cours sur cette règle. */
  busy: boolean;
  disabled: boolean;
  onToggle: () => void;
}

export default function StandardRuleRow({
  rule,
  port,
  loading,
  busy,
  disabled,
  onToggle,
}: Props) {
  const { t } = useTranslation();
  return (
    <TableRow sx={{ "&:last-child td": { border: 0 } }}>
      <TableCell>
        <LoadingSkeleton loading={loading}>
          <Typography variant="body2">{rule.name}</Typography>
        </LoadingSkeleton>
      </TableCell>
      <TableCell>
        <LoadingSkeleton loading={loading}>
          <Typography variant="body2" sx={{ fontFamily: FONT_MONO }}>
            {rule.port}
          </Typography>
        </LoadingSkeleton>
      </TableCell>
      <TableCell>
        <LoadingSkeleton loading={loading}>
          <Chip
            label={rule.protocol}
            size="small"
            variant="outlined"
            sx={{ typography: "micro" }}
          />
        </LoadingSkeleton>
      </TableCell>
      <TableCell>
        <LoadingSkeleton loading={loading}>
          <RuleStatus active={rule.active} port={port} />
        </LoadingSkeleton>
      </TableCell>
      <TableCell align="right">
        <LoadingSkeleton loading={loading} sx={{ ml: "auto" }}>
          <Button
            size="small"
            variant={rule.active ? "outlined" : "contained"}
            color={rule.active ? "error" : "success"}
            disabled={disabled}
            onClick={onToggle}
            sx={{ minWidth: 90 }}
          >
            {busy ? (
              <CircularProgress size={14} color="inherit" />
            ) : rule.active ? (
              t("network.standard.disable")
            ) : (
              t("network.standard.enable")
            )}
          </Button>
        </LoadingSkeleton>
      </TableCell>
    </TableRow>
  );
}
