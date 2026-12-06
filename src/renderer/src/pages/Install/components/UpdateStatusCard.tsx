import { Alert, Box, Button, Paper, Stack, Typography } from "@mui/material";
import SyncIcon from "@mui/icons-material/Sync";
import VerifiedIcon from "@mui/icons-material/Verified";
import { useTranslation } from "react-i18next";
import type { UpdateStatus } from "../hooks/useInstall";
import type { useVerifyFiles } from "../hooks/useVerifyFiles";
import VerifyOutcomeAlert from "./VerifyOutcomeAlert";
import LoadingSkeleton from "../../../components/common/LoadingSkeleton";
import SectionTitle from "../../../components/common/SectionTitle";

export default function UpdateStatusCard({
  updateStatus,
  checkingUpdate,
  running,
  steamInstalled,
  onCheckUpdate,
  onUpdate,
  verify,
}: {
  updateStatus: UpdateStatus | null;
  checkingUpdate: boolean;
  running: boolean;
  steamInstalled: boolean | null;
  onCheckUpdate: () => void;
  onUpdate: () => void;
  /** « Vérifier les fichiers » (caché pour une install de la bibliothèque Steam). */
  verify: ReturnType<typeof useVerifyFiles>;
}) {
  const { t } = useTranslation();
  return (
    <Paper sx={{ p: 2.5 }}>
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          mb: updateStatus?.checked ? 2 : 0,
        }}
      >
        <Box>
          <SectionTitle>{t("install.update.title")}</SectionTitle>
          {updateStatus?.installedBuild && (
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {t("install.update.installedBuild", {
                build: updateStatus.installedBuild,
              })}
            </Typography>
          )}
        </Box>
        <Stack
          direction="row"
          useFlexGap
          spacing={1}
          sx={{ flexWrap: "wrap", justifyContent: "flex-end" }}
        >
          {/* À côté de la vérification de version : ne change pas la version. */}
          {!verify.steamLibrary && (
            <LoadingSkeleton loading={verify.infoLoading}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<VerifiedIcon />}
                disabled={
                  verify.verifying ||
                  verify.serverRunning ||
                  running ||
                  !steamInstalled
                }
                onClick={() => void verify.verify()}
              >
                {verify.verifying
                  ? t("install.verify.verifying")
                  : t("install.verify.button")}
              </Button>
            </LoadingSkeleton>
          )}
          <Button
            size="small"
            variant="outlined"
            startIcon={<SyncIcon />}
            disabled={checkingUpdate || running || !steamInstalled}
            onClick={onCheckUpdate}
          >
            {checkingUpdate
              ? t("install.update.checking")
              : t("install.update.check")}
          </Button>
        </Stack>
      </Stack>

      {!verify.steamLibrary && verify.serverRunning && (
        <Typography
          variant="caption"
          sx={{ color: "warning.main", display: "block", mb: 1 }}
        >
          {t("install.verify.stopFirst")}
        </Typography>
      )}
      {verify.outcome && (
        <Box sx={{ mb: updateStatus?.checked ? 1.5 : 0, mt: 1.5 }}>
          <VerifyOutcomeAlert
            outcome={verify.outcome}
            disabled={running || verify.verifying || !steamInstalled}
            onUpdate={onUpdate}
          />
        </Box>
      )}

      {updateStatus?.checked &&
        (updateStatus.upToDate ? (
          <Alert severity="success" sx={{ mt: 0 }}>
            {t("install.update.upToDate")}
          </Alert>
        ) : updateStatus.installedBuild === null ? (
          <Alert severity="warning" sx={{ mt: 0 }}>
            {t("install.update.cannotRead")}
          </Alert>
        ) : (
          <Alert
            severity="warning"
            sx={{ mt: 0 }}
            action={
              <Button
                color="inherit"
                size="small"
                disabled={running || !steamInstalled}
                onClick={onUpdate}
              >
                {t("install.folder.update")}
              </Button>
            }
          >
            {updateStatus.requiredBuild
              ? t("install.update.availableWithBuild", {
                  build: updateStatus.requiredBuild,
                })
              : t("install.update.available")}
          </Alert>
        ))}
    </Paper>
  );
}
