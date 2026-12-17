import { Alert } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useTranslation } from "react-i18next";
import ConfigPage from "../../../../components/config/ConfigPage";
import { armaReforgerConfigService } from "../../services/configService";
import { FIELD_GROUPS } from "./fields";

// Pas de lockWhileRunning : le serveur ne réécrit pas config.json (vérifié),
// un enregistrement serveur lancé compte au prochain démarrage.
export default function ArmaReforgerConfig() {
  const { t } = useTranslation();
  return (
    <ConfigPage
      titleKey="armaReforgerConfig.title"
      subtitleKey="armaReforgerConfig.subtitle"
      folderPath={(serverPath) => serverPath}
      fieldGroups={FIELD_GROUPS}
      i18nFieldsPrefix="armaReforgerConfig.fields"
      readConfig={armaReforgerConfigService.readConfig}
      writeConfig={armaReforgerConfigService.writeConfig}
      notice={
        <Alert severity="info" icon={<InfoOutlinedIcon fontSize="inherit" />}>
          {t("armaReforgerConfig.notice")}
        </Alert>
      }
    />
  );
}
