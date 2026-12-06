import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type {
  BulkAction,
  BulkRun,
  GameType,
  OnlinePlayers,
  Server,
} from "@shared/types";
import { useServer } from "../../../context/ServerContext";
import { useNotification } from "../../../context/NotificationContext";
import { useNavigate } from "../../../context/NavigationContext";
import { errorMessage } from "../../../utils/appErrorMessage";
import { isBulkTarget, stopsServers } from "@shared/bulkTargets";
import { bulkCounts } from "./bulkTargets";

export interface BulkConfirmation {
  action: BulkAction;
  /** Serveurs lancés (tous) : ceux des cibles sont affichés. */
  players: OnlinePlayers[];
  /** Cibles non masquées (ou cochées, masquées comprises). */
  targets: Server[];
  /** Cibles masquées, incluses seulement si on le coche. */
  hidden: Server[];
  /** Joueurs illisibles : la case « Prévenir » reste proposée. */
  playersUnknown: boolean;
}

/**
 * Actions sur tous les serveurs : l'action tourne dans le main (elle continue
 * fenêtre fermée ou page quittée), la page lit son état au montage puis suit
 * `servers:bulk:changed`. Elles portent sur les serveurs cochés (`selected`,
 * masqués compris), sinon sur ceux affichés par le filtre par jeu (`shown`),
 * sans les masqués sauf si on les inclut.
 */
export function useBulkActions(
  shown: Server[],
  games: GameType[],
  selected: Server[],
) {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const { state, switchActive } = useServer();
  const navigate = useNavigate();
  const [run, setRun] = useState<BulkRun | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<BulkConfirmation | null>(
    null,
  );

  useEffect(() => {
    window.api.bulk
      .get()
      .then(setRun)
      .catch(() => setRun(null));
    return window.api.bulk.onChange(setRun);
  }, []);

  const hasSelection = selected.length > 0;
  const scope = hasSelection ? selected : shown;
  const counts = bulkCounts(scope, state.statuses, hasSelection);
  const busy = run !== null && !run.finished;
  const label = hasSelection
    ? t("servers.bulk.buttonSelected", { count: selected.length })
    : games.length === 1
      ? t("servers.bulk.buttonGame", {
          game: t(`servers.gamesShort.${games[0]}`, {
            defaultValue: t(`servers.games.${games[0]}`),
          }),
        })
      : games.length > 1
        ? t("servers.bulk.buttonFiltered")
        : t("servers.bulk.button");
  const targetsOf = (action: BulkAction) =>
    scope.filter((server) =>
      isBulkTarget(action, state.statuses[server.id] ?? "stopped"),
    );

  const launch = async (
    action: BulkAction,
    warnPlayers: boolean,
    includeHidden = false,
  ) => {
    setConfirmation(null);
    // Tous les serveurs visés : le main trie d'après le statut qu'il connaît
    // (celui de la page peut avoir quelques secondes de retard).
    const serverIds = scope
      .filter((server) => hasSelection || includeHidden || !server.hidden)
      .map((server) => server.id);
    try {
      setRun(await window.api.bulk.run(action, warnPlayers, serverIds));
      setDialogOpen(true);
    } catch (error) {
      notify(errorMessage(t, error), "error");
    }
  };

  /**
   * Personne de connu en ligne : pas de confirmation ni d'annonce (un
   * serveur qui sait prévenir ses joueurs sait aussi les compter).
   */
  const request = async (action: BulkAction) => {
    const all = targetsOf(action);
    // Masqués cochés : choisis un par un, pas de question pour les inclure.
    const isHidden = (server: Server) => !hasSelection && !!server.hidden;
    const targets = all.filter((server) => !isHidden(server));
    const hidden = all.filter(isHidden);
    const ask = (players: OnlinePlayers[], playersUnknown = false) =>
      setConfirmation({ action, players, targets, hidden, playersUnknown });
    // Masqués concernés : on demande s'il faut les inclure.
    const mustAsk = hidden.length > 0;
    if (!stopsServers(action)) return mustAsk ? ask([]) : launch(action, false);
    try {
      const players = await window.api.bulk.onlinePlayers();
      const ids = new Set(all.map((server) => server.id));
      if (
        mustAsk ||
        players.some(
          (entry) => ids.has(entry.serverId) && (entry.count ?? 0) > 0,
        )
      )
        return ask(players);
    } catch {
      // Joueurs illisibles : on demande quand même confirmation.
      return ask([], true);
    }
    return launch(action, false);
  };

  /** Bilan vu : l'action terminée est oubliée (main compris). */
  const dismiss = () => {
    window.api.bulk.dismiss().catch(() => {});
    setRun(null);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    if (run?.finished) dismiss();
  };

  const stopAfterCurrent = () => {
    window.api.bulk
      .stopAfterCurrent()
      .catch((error) => notify(errorMessage(t, error), "error"));
  };

  /** « Voir les logs » d'un serveur en échec : il devient le serveur actif. */
  const viewLogs = async (serverId: string) => {
    try {
      await switchActive(serverId);
      setDialogOpen(false);
      navigate("logs");
    } catch (error) {
      notify(errorMessage(t, error), "error");
    }
  };

  return {
    run,
    busy,
    counts,
    label,
    hasSelection,
    dialogOpen,
    openDialog: () => setDialogOpen(true),
    closeDialog,
    dismiss,
    confirmation,
    cancelConfirmation: () => setConfirmation(null),
    request,
    launch,
    stopAfterCurrent,
    viewLogs,
  };
}
