import { useId, useState, type MouseEvent, type ReactNode } from "react";
import { Button, IconButton, Menu, Tooltip } from "@mui/material";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { useTranslation } from "react-i18next";

interface Props {
  /**
   * `button` : bouton en contour à côté d'autres boutons (Dashboard, barre
   * de la page Mods) ; `icon` : icône seule dans une ligne de liste.
   */
  variant?: "button" | "icon";
  size?: "small" | "medium";
  /** Appelé à l'ouverture (ex : lire ce qui est disponible). */
  onOpen?: () => void;
  /**
   * Entrées du menu. `choose(action)` ferme le menu puis lance l'action :
   * un dialogue ouvert par une entrée doit être monté hors du menu, qui se
   * démonte en se fermant.
   */
  children: (choose: (action: () => void) => () => void) => ReactNode;
}

/**
 * Bouton « … » et son menu d'actions secondaires. L'état vit ici : un menu
 * affiché seulement fenêtre étroite (page Mods) ne peut pas se rouvrir sur
 * un bouton démonté quand la fenêtre change de taille.
 */
export default function MoreActionsMenu({
  variant = "button",
  size = "medium",
  onOpen,
  children,
}: Props) {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const label = t("common.moreActions");
  const triggerProps = {
    "aria-label": label,
    "aria-haspopup": "menu" as const,
    "aria-expanded": anchor !== null,
    "aria-controls": anchor ? menuId : undefined,
    onClick: (event: MouseEvent<HTMLElement>) => {
      setAnchor(event.currentTarget);
      onOpen?.();
    },
  };
  const choose = (action: () => void) => () => {
    setAnchor(null);
    action();
  };

  return (
    <>
      <Tooltip title={label}>
        {variant === "icon" ? (
          <IconButton size={size} {...triggerProps}>
            <MoreHorizIcon fontSize="small" />
          </IconButton>
        ) : (
          <Button
            variant="outlined"
            color="inherit"
            size={size}
            sx={{ minWidth: 0, px: 1 }}
            {...triggerProps}
          >
            <MoreHorizIcon fontSize={size === "small" ? "small" : "medium"} />
          </Button>
        )}
      </Tooltip>
      <Menu
        id={menuId}
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {children(choose)}
      </Menu>
    </>
  );
}
