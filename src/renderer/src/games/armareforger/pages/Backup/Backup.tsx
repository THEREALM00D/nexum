import { useServer } from "../../../../context/ServerContext";
import BackupPage from "../../../../components/backup/BackupPage";
import { useOpenFolder } from "../../../../hooks/useOpenFolder";

// Parties du serveur : <profil>\profile\.save\game (profil passé par Nexum
// avec -profile, dans le dossier du serveur).
export default function ArmaReforgerBackup() {
  const { state } = useServer();
  const openFolder = useOpenFolder();

  return (
    <BackupPage
      subtitleKey="armaReforgerBackup.subtitle"
      autoNoteKey="armaReforgerBackup.autoNote"
      onOpenSaveFolder={() =>
        openFolder(
          `${state.serverPath}/profile/profile/.save/game`,
          state.serverPath,
        )
      }
      openFolderTooltipKey="armaReforgerBackup.openSaveFolder"
    />
  );
}
