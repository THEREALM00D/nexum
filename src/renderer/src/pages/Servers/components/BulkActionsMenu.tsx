import { useId, useState, type ReactNode } from "react";
import {
  Button,
  Divider,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import StopIcon from "@mui/icons-material/Stop";
import UpdateIcon from "@mui/icons-material/Update";
import SyncIcon from "@mui/icons-material/Sync";
import { useTranslation } from "react-i18next";
import type { BulkAction } from "@shared/types";
import type { BulkCounts } from "../hooks/bulkTargets";

interface Props {
  /** « Tous les serveurs », les serveurs du filtre par jeu ou « N sélectionnés ». */
  label: string;
  /** Serveurs visés arrêtés (ou plantés) et lancés, masqués à part. */
  counts: BulkCounts;
  /** Des serveurs sont cochés : libellés sans « tous ». */
  hasSelection: boolean;
  /** Une action est en cours : menu désactivé. */
  busy: boolean;
  onSelect: (action: BulkAction) => void;
}

interface Entry {
  action: BulkAction;
  icon: ReactNode;
  /** Serveurs visés non masqués (affiché). */
  count: number;
  /** Serveurs masqués aussi concernés : l'entrée reste permise. */
  hiddenCount: number;
  hint?: string;
}

/** « Tous les serveurs ▾ » de l'en-tête de la page Serveurs. */
export default function BulkActionsMenu({
  label,
  counts,
  hasSelection,
  busy,
  onSelect,
}: Props) {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const captionId = useId();
  const stoppedHint = t("servers.bulk.stopped", { count: counts.down });
  const runningHint = t("servers.bulk.running", { count: counts.running });

  const entries: Entry[] = [
    {
      action: "startAll",
      icon: <PlayArrowIcon fontSize="small" color="success" />,
      count: counts.down,
      hiddenCount: counts.hiddenDown,
      hint: stoppedHint,
    },
    {
      action: "restartRunning",
      icon: <RestartAltIcon fontSize="small" color="warning" />,
      count: counts.running,
      hiddenCount: counts.hiddenRunning,
      hint: runningHint,
    },
    {
      action: "stopAll",
      icon: <StopIcon fontSize="small" color="error" />,
      count: counts.running,
      hiddenCount: counts.hiddenRunning,
      hint: runningHint,
    },
  ];
  const updateEntries: Entry[] = [
    {
      action: "updateStopped",
      icon: <UpdateIcon fontSize="small" />,
      count: counts.down,
      hiddenCount: counts.hiddenDown,
      hint: stoppedHint,
    },
    {
      action: "stopUpdateRestartAll",
      icon: <SyncIcon fontSize="small" />,
      count: counts.down + counts.running,
      hiddenCount: counts.hiddenDown + counts.hiddenRunning,
    },
  ];

  const renderEntry = ({ action, icon, count, hiddenCount, hint }: Entry) => (
    <MenuItem
      key={action}
      disabled={count + hiddenCount === 0}
      // La légende sous les entrées de mise à jour les décrit (lue avec elles).
      aria-describedby={
        action === "updateStopped" || action === "stopUpdateRestartAll"
          ? captionId
          : undefined
      }
      onClick={() => {
        setAnchor(null);
        onSelect(action);
      }}
    >
      <ListItemIcon>{icon}</ListItemIcon>
      <ListItemText
        primary={t(
          `servers.bulk.${hasSelection ? "actionsSelected" : "actions"}.${action}`,
        )}
      />
      {hint && (
        <Typography variant="caption" sx={{ color: "text.secondary", ml: 3 }}>
          {hiddenCount > 0
            ? t("servers.bulk.withHidden", { hint, count: hiddenCount })
            : hint}
        </Typography>
      )}
    </MenuItem>
  );

  return (
    <>
      <Button
        variant="outlined"
        color="inherit"
        startIcon={<MenuIcon />}
        endIcon={<ArrowDropDownIcon />}
        disabled={busy}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        aria-controls={anchor ? menuId : undefined}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        {label}
      </Button>
      <Menu
        id={menuId}
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {entries.map(renderEntry)}
        <Divider />
        {updateEntries.map(renderEntry)}
        {/* Pas une entrée du menu : `li` de présentation (un `p` n'a pas sa
            place dans la liste du menu). */}
        <Typography
          id={captionId}
          variant="caption"
          component="li"
          role="presentation"
          sx={{
            display: "block",
            color: "text.secondary",
            px: 2,
            pl: 7,
            pb: 0.5,
            maxWidth: 360,
          }}
        >
          {t("servers.bulk.menuCaption")}
        </Typography>
      </Menu>
    </>
  );
}
