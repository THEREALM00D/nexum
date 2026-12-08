import {
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Tooltip,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StopIcon from "@mui/icons-material/Stop";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import EditIcon from "@mui/icons-material/Edit";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import DeleteIcon from "@mui/icons-material/Delete";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useTranslation } from "react-i18next";
import type { Server, ServerStatus } from "@shared/types";
import MoreActionsMenu from "../../../components/common/MoreActionsMenu";

export interface ServerActionHandlers {
  onStart: (server: Server) => void;
  onStop: (server: Server) => void;
  onRestart: (server: Server) => void;
  onEdit: (server: Server) => void;
  onExport: (server: Server) => void;
  onDelete: (server: Server) => void;
  onToggleHidden: (server: Server) => void;
}

/**
 * Actions d'une ligne : un seul bouton Démarrer / Arrêter, Redémarrer, et le
 * reste dans un menu. Supprimer y est isolé, loin d'Arrêter, lui aussi rouge.
 */
export default function ServerRowActions({
  server,
  status,
  onStart,
  onStop,
  onRestart,
  onEdit,
  onExport,
  onDelete,
  onToggleHidden,
}: ServerActionHandlers & { server: Server; status: ServerStatus }) {
  const { t } = useTranslation();

  const isDown = status === "stopped" || status === "crashed";
  const mainLabel = t(`servers.serverActions.${isDown ? "start" : "stop"}`);

  return (
    <>
      <Tooltip title={mainLabel}>
        <span>
          <IconButton
            size="small"
            color={isDown ? "success" : "error"}
            disabled={status === "stopping"}
            aria-label={mainLabel}
            onClick={() => (isDown ? onStart(server) : onStop(server))}
          >
            {isDown ? (
              <PlayArrowIcon fontSize="small" />
            ) : (
              <StopIcon fontSize="small" />
            )}
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title={t("servers.serverActions.restart")}>
        <span>
          <IconButton
            size="small"
            color="warning"
            disabled={status !== "running"}
            aria-label={t("servers.serverActions.restart")}
            onClick={() => onRestart(server)}
          >
            <RestartAltIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <MoreActionsMenu variant="icon" size="small">
        {(choose) => [
          <MenuItem key="edit" onClick={choose(() => onEdit(server))}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary={t("servers.actions.edit")} />
          </MenuItem>,
          <MenuItem
            key="folder"
            onClick={choose(() => window.api.shell.openPath(server.path))}
          >
            <ListItemIcon>
              <FolderOpenIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary={t("servers.actions.openFolder")} />
          </MenuItem>,
          <MenuItem key="hidden" onClick={choose(() => onToggleHidden(server))}>
            <ListItemIcon>
              {server.hidden ? (
                <VisibilityIcon fontSize="small" />
              ) : (
                <VisibilityOffIcon fontSize="small" />
              )}
            </ListItemIcon>
            <ListItemText
              primary={t(
                server.hidden ? "servers.hidden.show" : "servers.hidden.hide",
              )}
              secondary={t(
                server.hidden
                  ? "servers.hidden.showHelper"
                  : "servers.hidden.hideHelper",
              )}
              // MenuItem est en nowrap : sans `whiteSpace`, l'aide était coupée
              slotProps={{
                secondary: { sx: { maxWidth: 260, whiteSpace: "normal" } },
              }}
            />
          </MenuItem>,
          // Monde copié serveur arrêté seulement (refusé par le main sinon)
          <MenuItem
            key="export"
            disabled={!isDown}
            onClick={choose(() => onExport(server))}
          >
            <ListItemIcon>
              <FileUploadIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary={t("servers.transfer.exportMenu")}
              secondary={
                isDown ? undefined : t("servers.transfer.exportStopFirst")
              }
            />
          </MenuItem>,
          <Divider key="divider" />,
          <MenuItem
            key="delete"
            onClick={choose(() => onDelete(server))}
            sx={{ color: "error.light" }}
          >
            <ListItemIcon sx={{ color: "inherit" }}>
              <DeleteIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary={t("servers.actions.delete")} />
          </MenuItem>,
        ]}
      </MoreActionsMenu>
    </>
  );
}
