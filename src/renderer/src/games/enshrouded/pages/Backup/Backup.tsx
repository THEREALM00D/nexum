import { useServer } from "../../../../context/ServerContext";
import BackupPage from "../../../../components/backup/BackupPage";
import { enshroudedConfigService } from "../../services/configService";
import { useOpenFolder } from "../../../../hooks/useOpenFolder";

// saveDirectory : relatif au dossier du serveur (./savegame) ou absolu.
const isAbsolute = (dir: string) => /^([A-Za-z]:[\\/]|[\\/]{2})/.test(dir);

export default function EnshroudedBackup() {
  const { state } = useServer();
  const openFolder = useOpenFolder();

  const openSaveFolder = async () => {
    const { saveDirectory } = await enshroudedConfigService
      .readConfig()
      .catch(() => ({ saveDirectory: "./savegame" }));
    const dir = saveDirectory || "./savegame";
    // Chemin absolu choisi hors du serveur : pas de dossier racine à vérifier
    if (isAbsolute(dir)) openFolder(dir);
    else
      openFolder(
        `${state.serverPath}/${dir.replace(/^\.[\\/]/, "")}`,
        state.serverPath,
      );
  };

  return (
    <BackupPage
      subtitleKey="enshroudedBackup.subtitle"
      autoNoteKey="enshroudedBackup.autoNote"
      onOpenSaveFolder={openSaveFolder}
      openFolderTooltipKey="enshroudedBackup.openWorldFolder"
    />
  );
}
