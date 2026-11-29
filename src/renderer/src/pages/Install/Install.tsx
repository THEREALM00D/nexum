import { useTranslation } from "react-i18next";
import { useInstall } from "./hooks/useInstall";
import { useVerifyFiles } from "./hooks/useVerifyFiles";
import SteamCmdCard from "./components/SteamCmdCard";
import InstallFolderCard from "./components/InstallFolderCard";
import LaunchArgsCard from "./components/LaunchArgsCard";
import UpdateStatusCard from "./components/UpdateStatusCard";
import InstallLogs from "./components/InstallLogs";
import FormPage from "../../components/common/FormPage";
import PageHeader from "../../components/common/PageHeader";

export default function Install() {
  const { t } = useTranslation();
  const {
    state,
    gameType,
    steamInstalled,
    installPath,
    setInstallPath,
    logs,
    clearLogs,
    running: installing,
    checkingUpdate,
    updateStatus,
    launchArgs,
    launchArgsLoading,
    setLaunchArgs,
    updateLaunchArgs,
    handleInstallSteam,
    handleInstallGame,
    handleUpdate,
    handleCheckUpdate,
    defaultInstallPath,
  } = useInstall();
  const verify = useVerifyFiles(clearLogs);
  // Une seule opération SteamCMD à la fois (installation, mise à jour, vérification).
  const running = installing || verify.verifying;

  return (
    <FormPage>
      <PageHeader
        title={t("install.title")}
        subtitle={t("install.subtitle", {
          game: t(`servers.games.${gameType}`),
        })}
      />

      <SteamCmdCard
        steamInstalled={steamInstalled}
        running={running}
        onInstall={handleInstallSteam}
      />

      <InstallFolderCard
        gameType={gameType}
        installPath={installPath}
        defaultInstallPath={defaultInstallPath}
        running={installing}
        busy={verify.verifying}
        steamInstalled={steamInstalled}
        hasServerPath={!!state.serverPath}
        onInstallPathChange={setInstallPath}
        onInstallGame={handleInstallGame}
        onUpdate={handleUpdate}
      />

      {gameType === "palworld" && (
        <LaunchArgsCard
          launchArgs={launchArgs}
          loading={launchArgsLoading}
          onCustomArgsChange={(v) =>
            setLaunchArgs({ ...launchArgs, customArgs: v })
          }
          onUpdate={updateLaunchArgs}
        />
      )}

      {state.serverPath && (
        <UpdateStatusCard
          updateStatus={updateStatus}
          checkingUpdate={checkingUpdate}
          running={running}
          steamInstalled={steamInstalled}
          onCheckUpdate={handleCheckUpdate}
          onUpdate={handleUpdate}
          verify={verify}
        />
      )}

      {logs.length > 0 && <InstallLogs logs={logs} />}
    </FormPage>
  );
}
