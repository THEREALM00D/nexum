import { useState } from "react";
import { Box, Stack, Tab, Tabs } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useValheimMods } from "./hooks/useValheimMods";
import { useValheimModConfigs } from "./hooks/useValheimModConfigs";
import BepInExBanner from "./components/BepInExBanner";
import PendingModsBanner from "./components/PendingModsBanner";
import { usePendingMods } from "./hooks/usePendingMods";
import { useModBrowser } from "./hooks/useModBrowser";
import ClientModsHint from "./components/ClientModsHint";
import ModCountTab from "../../../../components/mods/ModCountTab";
import ModInstallProgress from "./components/ModInstallProgress";
import { useModInstallProgress } from "./hooks/useModInstallProgress";
import ModsToolbar from "./components/ModsToolbar";
import InstalledModsList from "./components/InstalledModsList";
import ModBrowser from "./components/ModBrowser";
import DepsDialog from "./components/DepsDialog";
import ConfigFilesList from "./components/ConfigFilesList";
import ConfigFileEditorDialog from "./components/ConfigFileEditorDialog";
import InstallCodeDialog from "./components/InstallCodeDialog";
import ImportProfileDialog from "./components/ImportProfileDialog";
import PageHeader from "../../../../components/common/PageHeader";

type MainTab = "installed" | "browse" | "configs";

export default function ValheimMods() {
  const { t } = useTranslation();
  const [mainTab, setMainTab] = useState<MainTab>("installed");
  const [thunderstoreDialog, setThunderstoreDialog] = useState(false);
  const [profileDialog, setProfileDialog] = useState(false);

  const {
    bepInEx,
    installedMods,
    installedLoading,
    installing,
    installingBepInEx,
    installingDependencies,
    checkingUpdates,
    locale,
    pendingDeps,
    updates,
    deprecatedCodes,
    handleRemoveMod,
    handleToggleMod,
    handleInstallBepInEx,
    handleInstallMod,
    handleImportProfile,
    handleImportProfileFile,
    handleRefreshUpdates,
    handleUpdateAll,
    handleUpdateMod,
    handleInstallAllDeps,
    handleDismissDeps,
    reloadInstalled,
  } = useValheimMods();
  // Dans la page : l'onglet Parcourir garde sa liste quand on change d'onglet.
  const browser = useModBrowser();
  // Réinstallation après un import : installe BepInEx s'il manque, donc
  // exclusive avec « Installer BepInEx » et les autres installations.
  const pendingMods = usePendingMods(reloadInstalled);
  const busy =
    installing ||
    installingBepInEx ||
    installingDependencies ||
    pendingMods.installing;
  const installProgress = useModInstallProgress(busy);

  const configs = useValheimModConfigs();

  return (
    <Stack spacing={3} sx={{ height: "100%" }}>
      <PageHeader
        title={t("valheimMods.title")}
        subtitle={t("valheimMods.subtitle")}
      />

      {pendingMods.count === 0 && (
        <BepInExBanner
          detected={bepInEx}
          installing={installingBepInEx}
          disabled={busy}
          onInstall={handleInstallBepInEx}
        />
      )}
      <PendingModsBanner {...pendingMods} disabled={busy} />
      <ClientModsHint />

      <ModsToolbar
        busy={busy}
        checkingUpdates={checkingUpdates}
        updateCount={updates.length}
        onOpenThunderstore={() => setThunderstoreDialog(true)}
        onOpenProfile={() => setProfileDialog(true)}
        onRefreshUpdates={handleRefreshUpdates}
        onUpdateAll={handleUpdateAll}
      />

      {busy && <ModInstallProgress progress={installProgress} />}

      {/* Remplit le reste de la page : chaque liste défile seule, ses
          filtres et ces onglets restent visibles (ScrollPanel). */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Tabs
          value={mainTab}
          onChange={(_, value) => setMainTab(value as MainTab)}
          textColor="primary"
          indicatorColor="primary"
          sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}
        >
          <Tab
            value="installed"
            label={
              <ModCountTab
                label={t("valheimMods.tabs.installed")}
                count={installedMods.length}
              />
            }
          />
          <Tab value="browse" label={t("valheimMods.tabs.browse")} />
          <Tab value="configs" label={t("valheimMods.tabs.configs")} />
        </Tabs>

        {mainTab === "installed" && (
          <InstalledModsList
            mods={installedMods}
            loading={installedLoading}
            locale={locale}
            updates={updates}
            deprecatedCodes={deprecatedCodes}
            onRemove={handleRemoveMod}
            onToggle={handleToggleMod}
            onUpdate={handleUpdateMod}
          />
        )}

        {mainTab === "browse" && (
          <ModBrowser browser={browser} onInstallVersion={handleInstallMod} />
        )}

        {mainTab === "configs" && (
          <ConfigFilesList
            files={configs.files}
            loading={configs.loading}
            locale={locale}
            onOpen={configs.openFile}
          />
        )}
      </Box>

      <ConfigFileEditorDialog
        fileName={configs.editing}
        initialSearch={configs.initialSearch}
        entries={configs.entries}
        saving={configs.saving}
        dirty={configs.dirty}
        onChange={configs.updateEntry}
        onClose={configs.closeEditor}
        onSave={configs.save}
      />

      <InstallCodeDialog
        open={thunderstoreDialog}
        onClose={() => setThunderstoreDialog(false)}
        onInstall={handleInstallMod}
      />
      <ImportProfileDialog
        open={profileDialog}
        onClose={() => setProfileDialog(false)}
        onImportCode={handleImportProfile}
        onImportFile={handleImportProfileFile}
      />

      {/* Dialog dépendances manquantes */}
      {pendingDeps && (
        <DepsDialog
          modName={pendingDeps.modName}
          deps={pendingDeps.deps}
          onInstallAll={handleInstallAllDeps}
          onDismiss={handleDismissDeps}
        />
      )}
    </Stack>
  );
}
