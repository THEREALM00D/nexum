import { useEffect, useMemo, useState } from "react";
import type { ArmaReforgerModScenarioOption } from "@shared/types";
import ConfigForm from "../../../../../components/config/ConfigForm";
import type { ConfigSettings } from "../../../../../components/config/types";
import { armaReforgerConfigService } from "../../../services/configService";
import { fieldGroups } from "../fields";
import ConfigNotices from "./ConfigNotices";

const notices = (values: ConfigSettings) => <ConfigNotices values={values} />;

// Pas de lockWhileRunning : le serveur ne réécrit pas config.json (vérifié),
// un enregistrement serveur lancé compte au prochain démarrage.
export default function SettingsTab() {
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
    <ConfigForm
      fieldGroups={groups}
      i18nFieldsPrefix="armaReforgerConfig.fields"
      readConfig={armaReforgerConfigService.readConfig}
      writeConfig={armaReforgerConfigService.writeConfig}
      notice={notices}
    />
  );
}
