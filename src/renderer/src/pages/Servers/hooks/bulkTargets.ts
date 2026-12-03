import type { BulkAction, Server, ServerStatus } from "@shared/types";

/** Actions qui arrêtent des serveurs lancés : confirmation si des joueurs sont là. */
export const STOPPING_ACTIONS: BulkAction[] = [
  "stopAll",
  "restartRunning",
  "stopUpdateRestartAll",
];

const isDown = (status: ServerStatus) =>
  status === "stopped" || status === "crashed";

/** Même règle que `bulkTargets` du main, d'après le statut affiché. */
export function isBulkTarget(action: BulkAction, status: ServerStatus) {
  if (action === "startAll" || action === "updateStopped")
    return isDown(status);
  if (action === "stopUpdateRestartAll")
    return isDown(status) || status === "running";
  return status === "running";
}

/** Serveurs affichés et arrêtés / lancés, masqués à part. */
export function bulkCounts(
  servers: Server[],
  statuses: Record<string, ServerStatus>,
) {
  const statusOf = (server: Server) => statuses[server.id] ?? "stopped";
  const count = (hidden: boolean, wanted: (status: ServerStatus) => boolean) =>
    servers.filter(
      (server) => !!server.hidden === hidden && wanted(statusOf(server)),
    ).length;
  const running = (status: ServerStatus) => status === "running";
  return {
    down: count(false, isDown),
    running: count(false, running),
    hiddenDown: count(true, isDown),
    hiddenRunning: count(true, running),
  };
}

export type BulkCounts = ReturnType<typeof bulkCounts>;
