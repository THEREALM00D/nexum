import type { Server, ServerStatus } from "@shared/types";

/**
 * Serveurs arrêtés / lancés, masqués à part. `hiddenIncluded` : les masqués
 * comptent avec les autres (serveurs cochés, choisis un par un).
 */
export function bulkCounts(
  servers: Server[],
  statuses: Record<string, ServerStatus>,
  hiddenIncluded = false,
) {
  const statusOf = (server: Server) => statuses[server.id] ?? "stopped";
  const isHidden = (server: Server) => !hiddenIncluded && !!server.hidden;
  const count = (hidden: boolean, wanted: (status: ServerStatus) => boolean) =>
    servers.filter(
      (server) => isHidden(server) === hidden && wanted(statusOf(server)),
    ).length;
  const isDown = (status: ServerStatus) =>
    status === "stopped" || status === "crashed";
  const isRunning = (status: ServerStatus) => status === "running";
  return {
    down: count(false, isDown),
    running: count(false, isRunning),
    hiddenDown: count(true, isDown),
    hiddenRunning: count(true, isRunning),
  };
}

export type BulkCounts = ReturnType<typeof bulkCounts>;
