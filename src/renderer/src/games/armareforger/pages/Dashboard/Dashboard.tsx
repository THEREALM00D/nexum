import { useServer } from "../../../../context/ServerContext";
import SimpleDashboard from "../../../../components/server/SimpleDashboard";
import RemoteAdminNotice from "../../../../components/schedule/RemoteAdminNotice";
import { armaReforgerRconService } from "../../services/rconService";
import { useArmaReforgerPlayers } from "./hooks/useArmaReforgerPlayers";

export default function ArmaReforgerDashboard() {
  const { state } = useServer();
  const serverId = state.activeServerId;
  const players = useArmaReforgerPlayers(serverId, state.status === "running");

  return (
    <SimpleDashboard
      noServerPathKey="armaReforgerDashboard.noServerPath"
      infoKey="armaReforgerDashboard.info"
      players={players}
      // Sans RCON : pas de liste des joueurs (l'arrêt reste propre).
      warning={
        serverId && (
          <RemoteAdminNotice
            readEnabled={() => armaReforgerRconService.isEnabled(serverId)}
            enable={() => armaReforgerRconService.enable(serverId)}
            warningKey="armaReforgerDashboard.rconWarning"
            buttonKey="armaReforgerDashboard.enableRcon"
            enabledKey="armaReforgerDashboard.rconEnabled"
            lockedHintKey="armaReforgerDashboard.stopFirst"
          />
        )
      }
    />
  );
}
