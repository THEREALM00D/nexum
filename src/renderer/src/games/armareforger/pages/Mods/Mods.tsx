import { useState } from "react";
import { Box, Stack, Tab, Tabs } from "@mui/material";
import { useTranslation } from "react-i18next";
import PageHeader from "../../../../components/common/PageHeader";
import DismissibleHint from "../../../../components/common/DismissibleHint";
import ModCountTab from "../../../../components/mods/ModCountTab";
import { useServer } from "../../../../context/ServerContext";
import { isStopped } from "../../../../components/config/useConfigLoad";
import { useArmaReforgerMods } from "./hooks/useArmaReforgerMods";
import { useArmaReforgerModBrowser } from "./hooks/useArmaReforgerModBrowser";
import ModsNotices from "./components/ModsNotices";
import ModListTab from "./components/ModListTab";
import ModBrowser from "./components/ModBrowser";
import ModSettingsTab from "./components/ModSettingsTab";
import ModFilesTab from "./components/ModFilesTab";

type ModsTab = "list" | "browse" | "settings" | "files";

/**
 * Mods du Workshop du serveur : `game.mods` de config.json (plus les mods
 * désactivés, gardés par Nexum), téléchargés et mis à jour par le serveur
 * lui-même à chaque démarrage, recherche du Workshop (onglet Parcourir),
 * réglages des mods (`missionHeader`) et fichiers que les mods créent.
 */
export default function ArmaReforgerMods() {
  const { t } = useTranslation();
  const { state } = useServer();
  const mods = useArmaReforgerMods();
  const [tab, setTab] = useState<ModsTab>("list");
  // Première recherche au premier affichage de Parcourir, pas avant.
  const [browseOpened, setBrowseOpened] = useState(false);
  // Monté à la 1re visite puis gardé masqué : une saisie non enregistrée
  // survit au changement d'onglet.
  const [settingsOpened, setSettingsOpened] = useState(false);
  const browser = useArmaReforgerModBrowser(browseOpened);
  const listedIds = new Set((mods.data?.mods ?? []).map((mod) => mod.modId));

  return (
    <Stack spacing={3} sx={{ height: "100%" }}>
      <PageHeader
        title={t("armaReforgerMods.title")}
        subtitle={t("armaReforgerMods.subtitle")}
      />

      {/* Les deux onglets de réglages ont leur propre aide. */}
      {tab !== "settings" && tab !== "files" && (
        <DismissibleHint
          storageKey="armaReforgerMods.hintHidden"
          text={t("armaReforgerMods.hint")}
          showLabel={t("armaReforgerMods.hintShow")}
          hideLabel={t("armaReforgerMods.hintHide")}
        />
      )}

      <ModsNotices
        // Les fichiers des mods, eux, ne changent que serveur arrêté.
        running={!isStopped(state.status) && tab !== "files"}
        workshopIncomplete={mods.data?.workshopIncomplete === true}
        missingScenario={mods.data?.missingScenario ?? null}
        disabled={mods.busy}
        onRetry={() => void mods.retry()}
      />

      <Tabs
        value={tab}
        onChange={(_, value: ModsTab) => {
          setTab(value);
          if (value === "browse") setBrowseOpened(true);
          if (value === "settings") setSettingsOpened(true);
        }}
        textColor="primary"
        indicatorColor="primary"
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Tab
          value="list"
          label={
            <ModCountTab
              label={t("armaReforgerMods.tabs.list")}
              count={mods.data?.mods.length ?? 0}
            />
          }
        />
        <Tab value="browse" label={t("armaReforgerMods.tabs.browse")} />
        <Tab value="settings" label={t("armaReforgerMods.tabs.settings")} />
        <Tab value="files" label={t("armaReforgerMods.tabs.files")} />
      </Tabs>

      {tab === "list" && <ModListTab mods={mods} />}
      {tab === "browse" && (
        <ModBrowser
          browser={browser}
          listedIds={listedIds}
          disabled={mods.busy}
          onAdd={(id) => void mods.add(id)}
        />
      )}
      {tab === "files" && <ModFilesTab />}
      {settingsOpened && (
        <Box sx={tab === "settings" ? undefined : { display: "none" }}>
          <ModSettingsTab />
        </Box>
      )}
    </Stack>
  );
}
