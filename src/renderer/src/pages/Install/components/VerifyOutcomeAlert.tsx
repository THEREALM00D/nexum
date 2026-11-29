import { Alert, Button } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { VerifyOutcome } from "../hooks/useVerifyFiles";
import { useFormatSize } from "../../../hooks/useFormatSize";

interface Props {
  outcome: VerifyOutcome;
  disabled: boolean;
  onUpdate: () => void;
}

/** Résultat de « Vérifier les fichiers », dans la carte des mises à jour. */
export default function VerifyOutcomeAlert({
  outcome,
  disabled,
  onUpdate,
}: Props) {
  const { t } = useTranslation();
  const formatSize = useFormatSize();

  if (outcome.kind === "updateAvailable")
    return (
      <Alert
        severity="warning"
        action={
          <Button
            color="inherit"
            size="small"
            disabled={disabled}
            onClick={onUpdate}
          >
            {t("install.folder.update")}
          </Button>
        }
      >
        {outcome.message}
      </Alert>
    );
  return (
    <Alert severity="success">
      {outcome.kind === "intact"
        ? t("install.verify.intact")
        : t("install.verify.repaired", {
            count: outcome.files,
            size: formatSize(outcome.bytes),
          })}
    </Alert>
  );
}
