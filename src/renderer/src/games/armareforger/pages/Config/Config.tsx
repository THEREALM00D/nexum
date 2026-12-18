import { useEffect, useMemo, useState } from "react";
import { Alert } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useTranslation } from "react-i18next";
import ConfigPage from "../../../../components/config/ConfigPage";
import { armaReforgerConfigService } from "../../services/configService";
import type { ArmaReforgerModScenarioOption } from "@shared/types";
import { fieldGroups } from "./fields";

// Pas de lockWhileRunning : le serveur ne réécrit pas config.json (vérifié),
// un enregistrement serveur lancé compte au prochain démarrage.
export default function ArmaReforgerConfig() {
  const { t } = useTranslation();
  // Scénarios des mods actifs, gardés par la page Mods (lecture locale).
  const [modScenarios, setModScenarios] = useState<
    ArmaReforgerModScenarioOption[]
  >([]);
  useEffect(() => {
    window.api.armareforgerconfig
      .modScenarios()
      .then(setModScenarios)
      .catch(() => setModScenarios([]));
  }, []);
  const groups = useMemo(() => fieldGroups(modScenarios), [modScenarios]);

  return (
    <ConfigPage
      titleKey="armaReforgerConfig.title"
      subtitleKey="armaReforgerConfig.subtitle"
      folderPath={(serverPath) => serverPath}
      fieldGroups={groups}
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
