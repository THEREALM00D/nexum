import { useServer } from "../../../../context/ServerContext";
import BackupPage from "../../../../components/backup/BackupPage";
import WorldsCard from "./components/WorldsCard";
import { useOpenFolder } from "../../../../hooks/useOpenFolder";

export default function DragonwildsBackup() {
  const { state } = useServer();
  const openFolder = useOpenFolder();
  return (
    <BackupPage
      subtitleKey="dragonwildsBackup.subtitle"
      autoNoteKey="dragonwildsBackup.autoNote"
      onOpenSaveFolder={() =>
        openFolder(
          `${state.serverPath}/RSDragonwilds/Saved/SaveGames`,
          state.serverPath,
        )
      }
      openFolderTooltipKey="dragonwildsBackup.openWorldFolder"
      renderExtra={(refresh) => <WorldsCard onImported={refresh} />}
    />
  );
}
