import { Alert, Button, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useNavigate } from "../../../../../context/NavigationContext";

interface Props {
  running: boolean;
  workshopIncomplete: boolean;
  /** Scénario choisi qu'aucun mod actif ne fournit, null sinon. */
  missingScenario: string | null;
  disabled: boolean;
  onRetry: () => void;
}

// Avertissements au-dessus de la liste : changements pris au prochain
// démarrage, scénario dont le mod n'est plus actif (le serveur refuserait de
// démarrer), Workshop qui n'a pas répondu pour tous les mods.
export default function ModsNotices({
  running,
  workshopIncomplete,
  missingScenario,
  disabled,
  onRetry,
}: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  if (!running && !workshopIncomplete && !missingScenario) return null;

  return (
    <Stack spacing={1.5}>
      {running && (
        <Alert severity="info">{t("armaReforgerMods.notices.running")}</Alert>
      )}
      {missingScenario && (
        <Alert
          severity="warning"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => navigate("config")}
            >
              {t("armaReforgerMods.notices.openConfig")}
            </Button>
          }
        >
          {t("armaReforgerMods.notices.missingScenario", {
            scenario: missingScenario,
          })}
        </Alert>
      )}
      {workshopIncomplete && (
        <Alert
          severity="warning"
          action={
            <Button
              color="inherit"
              size="small"
              disabled={disabled}
              onClick={onRetry}
            >
              {t("armaReforgerMods.notices.retry")}
            </Button>
          }
        >
          {t("armaReforgerMods.notices.workshopIncomplete")}
        </Alert>
      )}
    </Stack>
  );
}
