import { useState } from "react";
import { Button, Tooltip } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { useTranslation } from "react-i18next";
import { useServer } from "../../../../context/ServerContext";
import CopyConfigDialog from "./CopyConfigDialog";

/** « Copier vers d'autres serveurs » (Essentiels, Mods). */
export default function CopyConfigButton({
  unsaved = false,
}: {
  unsaved?: boolean;
}) {
  const { t } = useTranslation();
  const { state } = useServer();
  const [open, setOpen] = useState(false);
  const servers = state.servers.filter((server) => server.gameType === "ark");
  const alone = servers.length < 2;

  return (
    <>
      <Tooltip title={alone ? t("arkCopy.noOther") : ""}>
        <span>
          <Button
            variant="outlined"
            startIcon={<ContentCopyIcon />}
            disabled={alone}
            onClick={() => setOpen(true)}
          >
            {t("arkCopy.title")}
          </Button>
        </span>
      </Tooltip>
      {open && (
        <CopyConfigDialog
          servers={servers}
          unsaved={unsaved}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
