import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ArkCopyPreview, Server } from "@shared/types";
import LoadingSkeleton from "../../../../components/common/LoadingSkeleton";
import SectionTitle from "../../../../components/common/SectionTitle";
import { useServer } from "../../../../context/ServerContext";
import { appErrorMessage } from "../../../../utils/appErrorMessage";
import CopyParts from "./CopyParts";
import CopyPreview from "./CopyPreview";
import CopyTargets from "./CopyTargets";
import { useCopyConfig } from "./useCopyConfig";

interface Props {
  servers: Server[];
  /** Saisie en cours : seul ce qui est enregistré est copié. */
  unsaved: boolean;
  onClose: () => void;
}

const PLACEHOLDER: ArkCopyPreview = {
  serverId: "",
  blocked: null,
  sharedConfig: false,
  alsoChanged: [],
  map: "TheIsland_WP",
  platformDiffers: false,
  addedMods: [{ id: 928621, name: "Utilities Plus" }],
  removedMods: [],
  modsChanged: true,
  settings: ["XPMultiplier", "TamingSpeedMultiplier"],
  resetSettings: [],
  modSettings: [],
  options: [],
};

/**
 * Copie ponctuelle des mods et réglages du serveur affiché vers d'autres
 * serveurs ARK, avec l'aperçu par serveur puis le bilan.
 */
export default function CopyConfigDialog({ servers, unsaved, onClose }: Props) {
  const { t } = useTranslation();
  const { state } = useServer();
  const copy = useCopyConfig();
  const nameOf = (id: string) =>
    state.servers.find((server) => server.id === id)?.name ?? id;
  const { results } = copy;

  return (
    <Dialog
      open
      onClose={copy.copying ? undefined : onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>{t("arkCopy.title")}</DialogTitle>
      <DialogContent>
        {results ? (
          <Stack spacing={1} sx={{ mt: 1 }}>
            {results.map(({ serverId, error }) => (
              <Alert key={serverId} severity={error ? "error" : "success"}>
                {error
                  ? t("arkCopy.result.failed", {
                      server: nameOf(serverId),
                      reason: appErrorMessage(t, error),
                    })
                  : t("arkCopy.result.copied", { server: nameOf(serverId) })}
              </Alert>
            ))}
          </Stack>
        ) : (
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("arkCopy.intro", { server: nameOf(copy.sourceId) })}
            </Typography>
            {unsaved && (
              <Alert severity="warning">{t("arkCopy.unsaved")}</Alert>
            )}
            <SectionTitle>{t("arkCopy.targets")}</SectionTitle>
            <CopyTargets
              servers={servers.filter((server) => server.id !== copy.sourceId)}
              selected={copy.targetIds}
              disabled={copy.copying}
              onChange={copy.setTarget}
            />
            <SectionTitle>{t("arkCopy.what")}</SectionTitle>
            <CopyParts
              parts={copy.parts}
              modsMode={copy.modsMode}
              onPartChange={copy.setPart}
              onModsModeChange={copy.setModsMode}
            />
            <SectionTitle>{t("arkCopy.changes")}</SectionTitle>
            {copy.ready && (copy.preview || copy.pending) ? (
              <LoadingSkeleton loading={!copy.preview} fullWidth>
                <Stack spacing={2}>
                  {(copy.preview ?? [PLACEHOLDER]).map((preview) => (
                    <CopyPreview
                      key={preview.serverId}
                      preview={preview}
                      name={nameOf(preview.serverId)}
                    />
                  ))}
                </Stack>
              </LoadingSkeleton>
            ) : (
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {t(copy.ready ? "arkCopy.previewFailed" : "arkCopy.choose")}
              </Typography>
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        {/* L'aperçu peut être sous le bord d'une petite fenêtre. */}
        {!results && copy.removedCount > 0 && (
          <Typography
            variant="body2"
            sx={{ color: "warning.main", mr: "auto", pl: 2 }}
          >
            {t("arkCopy.removedTotal", { count: copy.removedCount })}
          </Typography>
        )}
        <Button onClick={onClose} disabled={copy.copying}>
          {t(results ? "arkCopy.close" : "arkCopy.cancel")}
        </Button>
        {!results && (
          <Button
            variant="contained"
            onClick={() => void copy.copy()}
            disabled={copy.copying || copy.pending || copy.copyableCount === 0}
          >
            {t("arkCopy.copy", { count: copy.copyableCount })}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
