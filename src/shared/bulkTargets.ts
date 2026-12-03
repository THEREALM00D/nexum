import type { BulkAction, ServerStatus } from "./types";

// Cibles d'une action sur tous les serveurs, d'après leur statut : la même
// règle pour le main (qui décide) et la page Serveurs (nombres du menu et de
// la confirmation).

const isDown = (status: ServerStatus) =>
  status === "stopped" || status === "crashed";

export function isBulkTarget(
  action: BulkAction,
  status: ServerStatus,
): boolean {
  if (action === "startAll" || action === "updateStopped")
    return isDown(status);
  if (action === "stopUpdateRestartAll")
    return isDown(status) || status === "running";
  return status === "running";
}

/** Actions qui arrêtent des serveurs lancés (annonces, confirmation). */
export const stopsServers = (action: BulkAction): boolean =>
  action === "stopAll" ||
  action === "restartRunning" ||
  action === "stopUpdateRestartAll";
