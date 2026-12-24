import { Alert } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useTranslation } from "react-i18next";
import { launchArgumentsFromJson } from "@shared/launchArgumentsConvert";
import type { ConfigSettings } from "../../../../../components/config/types";

// Valeur de config.json qui laisse le scénario décider.
const NO_AI_LIMIT = -1;

/**
 * Aide de la page, et réglages présents à la fois dans config.json et dans
 * les arguments de lancement. Lequel gagne n'est pas observable sur un vrai
 * serveur : on demande de n'en garder qu'un.
 */
export default function ConfigNotices({ values }: { values: ConfigSettings }) {
  const { t } = useTranslation();
  const { known } = launchArgumentsFromJson(
    String(values.launchArguments ?? ""),
  );
  const duplicateAiLimit =
    "aiLimit" in known &&
    values.aiLimit !== undefined &&
    values.aiLimit !== NO_AI_LIMIT;
  const crashReportsOffByArgument =
    "disableCrashReporter" in known && values.disableCrashReporter === false;

  return (
    <>
      <Alert severity="info" icon={<InfoOutlinedIcon fontSize="inherit" />}>
        {t("armaReforgerConfig.notice")}
      </Alert>
      {duplicateAiLimit && (
        <Alert severity="warning">
          {t("armaReforgerConfig.duplicates.aiLimit")}
        </Alert>
      )}
      {crashReportsOffByArgument && (
        <Alert severity="info">
          {t("armaReforgerConfig.duplicates.disableCrashReporter")}
        </Alert>
      )}
    </>
  );
}
