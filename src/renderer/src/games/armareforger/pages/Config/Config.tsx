import { useState } from "react";
import { Tab, Tabs } from "@mui/material";
import { useTranslation } from "react-i18next";
import PageFrame from "../../../../components/config/PageFrame";
import PageHeader from "../../../../components/common/PageHeader";
import { useServer } from "../../../../context/ServerContext";
import { useConfirmLeave } from "../../../../context/UnsavedChangesContext";
import { useOpenFolder } from "../../../../hooks/useOpenFolder";
import SettingsTab from "./components/SettingsTab";
import RawConfigTab from "./components/RawConfigTab";

type ConfigTab = "settings" | "raw";

/**
 * Deux vues du même config.json. Une seule est montée, relue à l'ouverture :
 * gardées toutes les deux, enregistrer l'une remettrait les anciennes valeurs
 * par-dessus ce que l'autre vient d'écrire.
 */
export default function ArmaReforgerConfig() {
  const { t } = useTranslation();
  const { state } = useServer();
  const openFolder = useOpenFolder();
  const confirmLeave = useConfirmLeave();
  const [tab, setTab] = useState<ConfigTab>("settings");

  const select = async (next: ConfigTab) => {
    if (next !== tab && (await confirmLeave())) setTab(next);
  };

  return (
    <PageFrame
      header={
        <PageHeader
          title={t("armaReforgerConfig.title")}
          subtitle={t("armaReforgerConfig.subtitle")}
          onOpenFolder={() => openFolder(state.serverPath, state.serverPath)}
          folderTooltip={t("config.openFolder")}
        />
      }
    >
      <Tabs
        value={tab}
        onChange={(_, value: ConfigTab) => void select(value)}
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Tab value="settings" label={t("armaReforgerConfig.tabs.settings")} />
        <Tab value="raw" label={t("armaReforgerConfig.tabs.raw")} />
      </Tabs>
      {tab === "settings" ? <SettingsTab /> : <RawConfigTab />}
    </PageFrame>
  );
}
