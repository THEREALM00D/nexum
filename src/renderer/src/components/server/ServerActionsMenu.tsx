import { useState } from "react";
import { Divider, ListItemIcon, ListItemText, MenuItem } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import ChatIcon from "@mui/icons-material/Chat";
import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNew";
import { useTranslation } from "react-i18next";
import type {
  RemoteAdminUnavailable,
  Server,
  ServerStatus,
} from "@shared/types";
import { useServerAdminActions } from "../../hooks/useServerAdminActions";
import SendMessageDialog from "./SendMessageDialog";
import KillConfirmDialog from "./KillConfirmDialog";
import MoreActionsMenu from "../common/MoreActionsMenu";

interface Props {
  server: Server;
  status: ServerStatus;
}

/**
 * « ⋯ » du Dashboard : sauvegarder le monde, envoyer un message, tuer le
 * processus. Les deux premières passent par l'API REST ou RCON du jeu
 * (raison affichée sous l'entrée quand elles ne sont pas disponibles).
 */
export default function ServerActionsMenu({ server, status }: Props) {
  const { t } = useTranslation();
  const [messageOpen, setMessageOpen] = useState(false);
  const [killOpen, setKillOpen] = useState(false);
  const actions = useServerAdminActions(server.id, server.name);
  const { capabilities } = actions;
  const running = status === "running";

  const reasonText = (reason: RemoteAdminUnavailable | null | undefined) =>
    reason ? t(`serverMenu.unavailable.${reason}`) : undefined;

  return (
    <>
      <MoreActionsMenu onOpen={() => void actions.loadCapabilities()}>
        {(choose) => [
          <MenuItem
            key="save"
            disabled={!running || !capabilities || capabilities.save !== null}
            onClick={choose(() => void actions.saveNow())}
          >
            <ListItemIcon>
              <SaveIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary={t("serverMenu.saveNow")}
              secondary={reasonText(capabilities?.save)}
            />
          </MenuItem>,
          <MenuItem
            key="message"
            disabled={
              !running || !capabilities || capabilities.announce !== null
            }
            onClick={choose(() => setMessageOpen(true))}
          >
            <ListItemIcon>
              <ChatIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary={t("serverMenu.sendMessage")}
              secondary={reasonText(capabilities?.announce)}
            />
          </MenuItem>,
          <Divider key="divider" />,
          <MenuItem
            key="kill"
            onClick={choose(() => setKillOpen(true))}
            sx={{ color: "error.light" }}
          >
            <ListItemIcon sx={{ color: "inherit" }}>
              <PowerSettingsNewIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary={t("serverMenu.kill")}
              secondary={t("serverMenu.killHelper")}
            />
          </MenuItem>,
        ]}
      </MoreActionsMenu>

      <SendMessageDialog
        open={messageOpen}
        capabilities={capabilities}
        onClose={() => setMessageOpen(false)}
        onSend={async (message) => {
          if (await actions.sendMessage(message)) setMessageOpen(false);
        }}
      />
      <KillConfirmDialog
        open={killOpen}
        serverName={server.name}
        onClose={() => setKillOpen(false)}
        onConfirm={() => {
          setKillOpen(false);
          void actions.kill();
        }}
      />
    </>
  );
}
