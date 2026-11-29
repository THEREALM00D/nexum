import {
  Box,
  ButtonBase,
  CircularProgress,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";
import type { AppUpdateStatus } from "@shared/types";
import { FOCUS_RING_SX } from "../../theme";
import LoadingSkeleton from "../common/LoadingSkeleton";
import DiscordButton from "./DiscordButton";
import { useAppUpdate } from "./hooks/useAppUpdate";
import { CAN_CHECK_STATES } from "./UpdateIndicator";
import UpdateStatusDetails from "./UpdateStatusDetails";

// États qui demandent un bouton ou un message : une seconde ligne, seul cas
// où le pied de la Sidebar dépasse une ligne.
const ACTION_STATES: AppUpdateStatus["state"][] = [
  "available",
  "downloading",
  "downloaded",
  "error",
];

/** Bas de la Sidebar dépliée : aide à gauche, état de la mise à jour à droite. */
export default function SidebarFooter() {
  const { t } = useTranslation();
  const { currentVersion, status, loading, check, download, install } =
    useAppUpdate();
  const canCheck = CAN_CHECK_STATES.includes(status.state);
  // « 0.00.0 » : largeur réaliste pour le skeleton avant la vraie version
  const version = t("sidebar.version", {
    version: currentVersion || "0.00.0",
  });

  const tooltip = (() => {
    switch (status.state) {
      case "upToDate":
        return t("sidebar.update.checkedAt", {
          version,
          time: format(status.checkedAt, "HH:mm"),
        });
      case "checking":
        return t("sidebar.update.checking");
      case "unavailable":
        return t("sidebar.update.unavailable");
      case "devMode":
        return t("sidebar.update.devMode");
      default:
        return canCheck ? t("sidebar.update.checkNow") : version;
    }
  })();

  // Emplacement d'icône de taille fixe : actualiser, spinner pendant la
  // recherche, coche à « À jour ». Le numéro reste affiché dans tous les
  // états, sur la même ligne que l'aide (tronqué au besoin) : avec un numéro
  // de bêta, le passage à la ligne puis le retour sur une ligne décalaient
  // toute la Sidebar pendant la recherche.
  const statusIcon =
    status.state === "checking" ? (
      <CircularProgress size={11} color="inherit" />
    ) : status.state === "upToDate" ? (
      <CheckCircleOutlineIcon sx={{ fontSize: 13, color: "success.main" }} />
    ) : canCheck ? (
      <RefreshIcon sx={{ fontSize: 13 }} />
    ) : null;

  return (
    <Box>
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", gap: 0.5 }}
      >
        <Box sx={{ flexShrink: 0 }}>
          <DiscordButton collapsed={false} />
        </Box>
        <LoadingSkeleton loading={loading} sx={{ minWidth: 0 }}>
          <Tooltip title={tooltip}>
            <ButtonBase
              onClick={canCheck ? check : undefined}
              aria-disabled={!canCheck}
              // La version est déjà dans l'infobulle de la plupart des états.
              aria-label={
                tooltip.includes(version) ? tooltip : `${version} · ${tooltip}`
              }
              sx={{
                gap: 0.5,
                px: 0.5,
                py: 0.25,
                minWidth: 0,
                maxWidth: "100%",
                borderRadius: 1,
                color: "text.secondary",
                cursor: canCheck ? "pointer" : "default",
                ...FOCUS_RING_SX,
              }}
            >
              <Typography variant="caption" noWrap>
                {version}
              </Typography>
              <Box
                sx={{
                  width: 13,
                  height: 13,
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {statusIcon}
              </Box>
            </ButtonBase>
          </Tooltip>
        </LoadingSkeleton>
      </Stack>
      {!loading && ACTION_STATES.includes(status.state) && (
        <Box sx={{ px: 1, pb: 1 }}>
          <UpdateStatusDetails
            status={status}
            justify="center"
            onRetry={check}
            onDownload={download}
            onInstall={install}
          />
        </Box>
      )}
    </Box>
  );
}
