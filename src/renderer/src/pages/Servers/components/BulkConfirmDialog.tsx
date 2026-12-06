import { useEffect, useState } from "react";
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
import StopIcon from "@mui/icons-material/Stop";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { useTranslation } from "react-i18next";
import type { BulkAction, Server } from "@shared/types";
import CheckboxField from "../../../components/common/CheckboxField";
import type { BulkConfirmation } from "../hooks/useBulkActions";
import { stopsServers } from "@shared/bulkTargets";
import { serverName } from "../hooks/useBulkStepText";
import { useServer } from "../../../context/ServerContext";

interface Props {
  confirmation: BulkConfirmation | null;
  servers: Server[];
  onCancel: () => void;
  onConfirm: (
    action: BulkAction,
    warnPlayers: boolean,
    includeHidden: boolean,
  ) => void;
}

/**
 * Avant une action groupée : les serveurs lancés concernés avec leurs
 * joueurs, et le choix de les prévenir d'abord ; les serveurs masqués
 * concernés, inclus seulement si on le coche.
 */
export default function BulkConfirmDialog({
  confirmation,
  servers,
  onCancel,
  onConfirm,
}: Props) {
  const { t } = useTranslation();
  const { state } = useServer();
  const [warnPlayers, setWarnPlayers] = useState(true);
  const [includeHidden, setIncludeHidden] = useState(false);
  // Dernière confirmation affichée : le contenu ne change pas pendant le
  // fondu de fermeture (confirmation déjà remise à null).
  const [shown, setShown] = useState<BulkConfirmation | null>(null);

  useEffect(() => {
    if (!confirmation) return;
    setShown(confirmation);
    setWarnPlayers(true);
    setIncludeHidden(false);
  }, [confirmation]);

  const action = shown?.action ?? "stopAll";
  const stopping = stopsServers(action);
  const hidden = shown?.hidden ?? [];
  const targets = [...(shown?.targets ?? []), ...(includeHidden ? hidden : [])];
  const playersOf = (serverId: string) =>
    shown?.players.find((entry) => entry.serverId === serverId);
  // Serveurs lancés concernés, avec leurs joueurs.
  const running = targets.filter((server) => playersOf(server.id));
  const playerTotal = running.reduce(
    (sum, server) => sum + (playersOf(server.id)?.count ?? 0),
    0,
  );
  // Prévenir n'a de sens qu'avec des joueurs connus parmi les cibles (ou
  // illisibles) : sinon un arrêt sans personne attendait 30 min d'annonces.
  const canWarn = stopping && (playerTotal > 0 || !!shown?.playersUnknown);
  const playersText = (playerCount: number | null | undefined) => {
    if (playerCount === undefined) return null;
    if (playerCount === null) return t("servers.bulk.confirm.unknownPlayers");
    if (playerCount === 0) return t("servers.bulk.confirm.noPlayers");
    return t("servers.bulk.confirm.players", { count: playerCount });
  };
  const hiddenLine = (server: Server) =>
    [
      server.name,
      t(`servers.status.${state.statuses[server.id] ?? "stopped"}`),
      playersText(playersOf(server.id)?.count),
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <Dialog
      open={confirmation !== null}
      onClose={onCancel}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        {t(`servers.bulk.confirm.title.${action}`, {
          count: targets.length,
        })}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {playerTotal > 0 && (
            <Alert severity="warning">
              {t("servers.bulk.confirm.playersOnline", { count: playerTotal })}
            </Alert>
          )}
          {playerTotal > 0 && (
            <Stack spacing={0.5}>
              {running.map((server) => (
                <Stack
                  key={server.id}
                  direction="row"
                  spacing={2}
                  useFlexGap
                  sx={{ justifyContent: "space-between", flexWrap: "wrap" }}
                >
                  <Typography variant="body2">
                    {serverName(servers, server.id)}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {playersText(playersOf(server.id)?.count)}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          )}
          {hidden.length > 0 && (
            <CheckboxField
              checked={includeHidden}
              onChange={setIncludeHidden}
              label={t("servers.bulk.confirm.includeHidden", {
                count: hidden.length,
              })}
              helper={hidden.map(hiddenLine).join(", ")}
            />
          )}
          {canWarn && (
            <CheckboxField
              checked={warnPlayers}
              onChange={setWarnPlayers}
              label={t("servers.bulk.confirm.warnPlayers")}
              helper={t("servers.bulk.confirm.warnHelper")}
            />
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>{t("servers.bulk.confirm.cancel")}</Button>
        <Button
          variant="contained"
          color={stopping ? "error" : "primary"}
          startIcon={stopping ? <StopIcon /> : <PlayArrowIcon />}
          disabled={targets.length === 0}
          onClick={() =>
            onConfirm(action, canWarn && warnPlayers, includeHidden)
          }
        >
          {t(`servers.bulk.confirm.button.${action}`, {
            count: targets.length,
          })}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
