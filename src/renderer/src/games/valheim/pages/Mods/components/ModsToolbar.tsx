import type { ReactNode } from "react";
import {
  Button,
  CircularProgress,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Stack,
  useMediaQuery,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import RefreshIcon from "@mui/icons-material/Refresh";
import SettingsIcon from "@mui/icons-material/Settings";
import ShareIcon from "@mui/icons-material/Share";
import SystemUpdateAltIcon from "@mui/icons-material/SystemUpdateAlt";
import { useTranslation } from "react-i18next";
import { NARROW_WINDOW_QUERY } from "../../../../../theme";
import { useShareModpack } from "../hooks/useShareModpack";
import ShareModpackDialog from "./ShareModpackDialog";
import MoreActionsMenu from "../../../../../components/common/MoreActionsMenu";

interface Props {
  busy: boolean;
  checkingUpdates: boolean;
  updateCount: number;
  onOpenThunderstore: () => void;
  onOpenProfile: () => void;
  onRefreshUpdates: () => void;
  onUpdateAll: () => void;
}

interface SecondaryAction {
  key: string;
  icon: ReactNode;
  label: string;
  disabled: boolean;
  onClick: () => void;
}

/**
 * Boutons de la page Mods. Fenêtre étroite : ajouter un mod, vérifier et
 * installer les mises à jour restent visibles, le reste (profil, partage,
 * dossiers) passe dans un menu « … », sinon six boutons prenaient trois
 * lignes au-dessus des listes.
 */
export default function ModsToolbar({
  busy,
  checkingUpdates,
  updateCount,
  onOpenThunderstore,
  onOpenProfile,
  onRefreshUpdates,
  onUpdateAll,
}: Props) {
  const { t } = useTranslation();
  const narrow = useMediaQuery(NARROW_WINDOW_QUERY, { noSsr: true });
  // Dialogue hors du menu : le menu se démonte en se fermant.
  const shareModpack = useShareModpack();

  const secondary: SecondaryAction[] = [
    {
      key: "profile",
      icon: <DownloadIcon fontSize="small" />,
      label: t("valheimMods.thunderstore.importProfile"),
      disabled: busy,
      onClick: onOpenProfile,
    },
    {
      key: "share",
      icon: <ShareIcon fontSize="small" />,
      label: t("valheimMods.share.button"),
      disabled: busy,
      onClick: () => void shareModpack.share(),
    },
    {
      key: "plugins",
      icon: <FolderOpenIcon fontSize="small" />,
      label: t("valheimMods.folders.plugins"),
      disabled: false,
      onClick: () => void window.api.valheim.mods.openPluginsFolder(),
    },
    {
      key: "config",
      icon: <SettingsIcon fontSize="small" />,
      label: t("valheimMods.folders.config"),
      disabled: false,
      onClick: () => void window.api.valheim.mods.openConfigFolder(),
    },
  ];

  return (
    // useFlexGap : sinon la 2e ligne (fenêtre étroite) est décalée par la
    // marge gauche que `spacing` met sur chaque bouton.
    <Stack
      direction="row"
      spacing={1}
      useFlexGap
      sx={{ alignItems: "flex-start", flexWrap: "wrap" }}
    >
      <Button
        variant="outlined"
        size="small"
        startIcon={<DownloadIcon />}
        onClick={onOpenThunderstore}
        disabled={busy}
      >
        {t("valheimMods.thunderstore.title")}
      </Button>
      {!narrow &&
        secondary.map((action) => (
          <Button
            key={action.key}
            variant="outlined"
            size="small"
            startIcon={action.icon}
            onClick={action.onClick}
            disabled={action.disabled}
          >
            {action.label}
          </Button>
        ))}
      <Button
        variant="outlined"
        size="small"
        startIcon={
          checkingUpdates ? <CircularProgress size={14} /> : <RefreshIcon />
        }
        onClick={onRefreshUpdates}
        disabled={busy || checkingUpdates}
      >
        {t("valheimMods.updates.refresh")}
      </Button>
      {updateCount > 0 && (
        <Button
          variant="contained"
          size="small"
          color="warning"
          startIcon={<SystemUpdateAltIcon />}
          onClick={onUpdateAll}
          disabled={busy}
        >
          {t("valheimMods.updates.updateAll", { count: updateCount })}
        </Button>
      )}
      {narrow && (
        <MoreActionsMenu size="small">
          {(choose) =>
            secondary.map((action) => (
              <MenuItem
                key={action.key}
                disabled={action.disabled}
                onClick={choose(action.onClick)}
              >
                <ListItemIcon>{action.icon}</ListItemIcon>
                <ListItemText primary={action.label} />
              </MenuItem>
            ))
          }
        </MoreActionsMenu>
      )}
      <ShareModpackDialog {...shareModpack} />
    </Stack>
  );
}
