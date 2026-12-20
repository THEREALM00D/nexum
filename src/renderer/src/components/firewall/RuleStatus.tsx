import { Stack, Tooltip, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import BlockIcon from "@mui/icons-material/Block";
import { useTranslation } from "react-i18next";
import type { FirewallPortState } from "@shared/types";

interface Props {
  /** La règle de Nexum existe. */
  active: boolean;
  /** État réel du port, toutes règles confondues (règles d'un jeu). */
  port?: FirewallPortState;
}

/** Une règle qui bloque l'emporte sur celle de Nexum, même active. */
export default function RuleStatus({ active, port }: Props) {
  const { t } = useTranslation();
  const name = port?.ruleName ?? "";
  const status =
    port?.state === "blocked"
      ? {
          color: "error.light",
          Icon: BlockIcon,
          label: t("existingRules.state.blocked"),
          help: t("existingRules.state.blockedBy", { name }),
        }
      : active
        ? {
            color: "success.main",
            Icon: CheckCircleIcon,
            label: t("network.standard.active"),
            help: "",
          }
        : port?.state === "open"
          ? {
              color: "success.main",
              Icon: CheckCircleIcon,
              label: t("existingRules.state.open"),
              help: t("existingRules.state.openBy", { name }),
            }
          : {
              color: "text.disabled",
              Icon: CancelIcon,
              label: t("network.standard.inactive"),
              help: "",
            };
  return (
    <Tooltip title={status.help} describeChild>
      <Stack
        direction="row"
        spacing={0.5}
        sx={{ alignItems: "center", color: status.color }}
      >
        <status.Icon sx={{ fontSize: 16 }} />
        <Typography variant="caption">{status.label}</Typography>
      </Stack>
    </Tooltip>
  );
}
