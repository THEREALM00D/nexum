import type { Server, ServerStatus } from "@shared/types";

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
