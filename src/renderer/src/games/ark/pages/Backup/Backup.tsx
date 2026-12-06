import { useServer } from "../../../../context/ServerContext";
import BackupPage from "../../../../components/backup/BackupPage";
import { arkConfigService } from "../../services/configService";
import ProfilesTab from "./components/ProfilesTab";
import { useOpenFolder } from "../../../../hooks/useOpenFolder";

// Onglet à côté de « Monde » : profils des joueurs, sauvegardés à part.
const TABS = [
  {
    value: "profiles",
    labelKey: "arkBackup.profiles.tab",
    render: () => <ProfilesTab />,
  },
];

export default function ArkBackup() {
  const { state } = useServer();
  const openFolder = useOpenFolder();

  // Dossier du monde de la carte choisie : Saved/SavedArks/<Carte>, ou
  // Saved/<dossier>/<Carte> avec AltSaveDirectoryName (comme getSavePath).
  const openSaveFolder = async () => {
    const { map, saveDirectory } = await arkConfigService
      .readConfig()
      .catch(() => ({ map: "TheIsland_WP", saveDirectory: "" }));
    openFolder(
      `${state.serverPath}/ShooterGame/Saved/${saveDirectory || "SavedArks"}/${map}`,
      state.serverPath,
    );
  };

  return (
    <BackupPage
      subtitleKey="arkBackup.subtitle"
      autoNoteKey="arkBackup.autoNote"
      onOpenSaveFolder={openSaveFolder}
      openFolderTooltipKey="arkBackup.openWorldFolder"
      tabs={TABS}
    />
  );
}
