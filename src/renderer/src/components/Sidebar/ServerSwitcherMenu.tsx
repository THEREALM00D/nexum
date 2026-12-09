import {
  Box,
  Chip,
  Divider,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import SettingsIcon from "@mui/icons-material/Settings";
import FilterListOffIcon from "@mui/icons-material/FilterListOff";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useTranslation } from "react-i18next";
import { useServer } from "../../context/ServerContext";
import { useGameFilter } from "../../hooks/useGameFilter";
import ServerTile from "../common/ServerTile";

interface Props {
  anchor: HTMLElement | null;
  onClose: () => void;
  onSelect: (id: string) => void;
  onManage: () => void;
}

/**
 * Serveurs du sélecteur : ceux du filtre par jeu (page Serveurs), sans les
 * masqués, plus le serveur actif quoi qu'il arrive.
 */
export default function ServerSwitcherMenu({
  anchor,
  onClose,
  onSelect,
  onManage,
}: Props) {
  const { state } = useServer();
  const { t } = useTranslation();
  const filter = useGameFilter(state.servers);
  const activeId = state.activeServerId;
  const listed = state.servers.filter(
    (server) =>
      server.id === activeId || (filter.matches(server) && !server.hidden),
  );
  // Ceux que la page Serveurs montre (même filtre), hors de l'actif déjà listé.
  const hiddenCount = state.servers.filter(
    (server) =>
      server.hidden && filter.matches(server) && server.id !== activeId,
  ).length;
  const filterNames = filter.games
    .map((game) => t(`servers.games.${game}`))
    .join(", ");

  return (
    <Menu
      anchorEl={anchor}
      open={anchor !== null}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            minWidth: 220,
            maxWidth: 340,
            // MenuItem est en nowrap : « Filtré : … » avec beaucoup de jeux
            // était coupé au bord du menu au lieu de passer à la ligne.
            "& .MuiListItemText-secondary": { whiteSpace: "normal" },
          },
        },
      }}
    >
      {listed.length === 0 && (
        <MenuItem disabled>
          <ListItemText
            primary={t(
              state.servers.length === 0
                ? "sidebar.noServers"
                : "sidebar.noMatch",
            )}
          />
        </MenuItem>
      )}
      {listed.map((server) => {
        const active = server.id === activeId;
        return (
          <MenuItem
            key={server.id}
            selected={active}
            onClick={() => onSelect(server.id)}
          >
            <ListItemIcon>
              <ServerTile name={server.name} color={server.color} />
            </ListItemIcon>
            <ListItemText
              primary={
                <Box
                  component="span"
                  sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                  {server.name}
                  {server.hidden && (
                    <Chip
                      icon={<VisibilityOffIcon />}
                      label={t("sidebar.hidden")}
                      size="small"
                      variant="outlined"
                      sx={{ typography: "micro", height: 20 }}
                    />
                  )}
                </Box>
              }
              secondary={
                server.hidden || !filter.matches(server)
                  ? t("sidebar.keptWhileActive")
                  : undefined
              }
            />
            {active && (
              <CheckIcon
                fontSize="small"
                sx={{ ml: 1, color: "primary.main" }}
              />
            )}
          </MenuItem>
        );
      })}
      <Divider />
      {filter.active && (
        <MenuItem
          onClick={() => {
            // Fermé : l'entrée qui a le focus disparaît avec le filtre.
            filter.clear();
            onClose();
          }}
        >
          <ListItemIcon>
            <FilterListOffIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary={t("sidebar.clearFilter")}
            secondary={t("sidebar.filtered", { games: filterNames })}
          />
        </MenuItem>
      )}
      {hiddenCount > 0 && (
        <MenuItem onClick={onManage}>
          <ListItemIcon>
            <VisibilityOffIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary={t("sidebar.hiddenCount", { count: hiddenCount })}
          />
        </MenuItem>
      )}
      <MenuItem onClick={onManage}>
        <ListItemIcon>
          <SettingsIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText primary={t("sidebar.manageServers")} />
      </MenuItem>
    </Menu>
  );
}
