import type {
  RamHistory,
  RamRestart,
  RamRestartCause,
} from "../../shared/types";
import type { ServerManager } from "../server/ServerManager";

/** Au-delà, les points sont fusionnés deux par deux. */
const MAX_POINTS = 720;
/**
 * Un serveur redémarré chaque nuit par la planification garde la même courbe
 * indéfiniment : sans cette fenêtre, elle perdrait toute précision.
 */
const WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

/** Une ou plusieurs lectures d'affilée. */
interface StoredPoint {
  /** Heure de la lecture la plus haute. */
  at: number;
  peakGb: number;
  /** Somme et nombre de lectures : la moyenne reste exacte après fusion. */
  sumGb: number;
  count: number;
  /** Numéro du démarrage dans la courbe : jamais de fusion entre deux. */
  segment: number;
}

interface Run {
  /** Démarrage en cours de mesure (`ServerManager.getStartup().startedAt`). */
  startup: number;
  startedAt: number;
  lastAt: number;
  segment: number;
  /** Lectures par point, doublé à chaque fusion. */
  readingsPerPoint: number;
  points: StoredPoint[];
  restarts: RamRestart[];
  truncated: boolean;
}

const runs = new Map<string, Run>();

function mergePoints(first: StoredPoint, second: StoredPoint): StoredPoint {
  const highest = second.peakGb > first.peakGb ? second : first;
  return {
    ...highest,
    sumGb: first.sumGb + second.sumGb,
    count: first.count + second.count,
  };
}

/** Fusion deux par deux en gardant le maximum : un pic ne disparaît pas. */
function halvePoints(points: StoredPoint[]): StoredPoint[] {
  const merged: StoredPoint[] = [];
  for (let index = 0; index < points.length; index++) {
    const point = points[index];
    const next = points[index + 1];
    if (next && next.segment === point.segment) {
      merged.push(mergePoints(point, next));
      index++;
    } else {
      merged.push(point);
    }
  }
  return merged;
}

/** Oublie le début de la courbe. */
function dropPointsBefore(run: Run, oldest: number): void {
  if (run.startedAt >= oldest) return;
  run.truncated = true;
  run.points = run.points.filter((point) => point.at >= oldest);
  run.startedAt = run.points[0]?.at ?? oldest;
  run.restarts = run.restarts.filter((restart) => restart.at > run.startedAt);
}

/** Ajoute une lecture ; un démarrage inconnu ouvre une nouvelle courbe. */
export function recordRam(
  serverId: string,
  startup: number,
  ramGb: number,
  now = Date.now(),
): void {
  let run = runs.get(serverId);
  if (!run || run.startup !== startup) {
    run = {
      startup,
      startedAt: startup,
      lastAt: now,
      segment: 0,
      readingsPerPoint: 1,
      points: [],
      restarts: [],
      truncated: false,
    };
    runs.set(serverId, run);
  }
  const reading: StoredPoint = {
    at: now,
    peakGb: ramGb,
    sumGb: ramGb,
    count: 1,
    segment: run.segment,
  };
  const last = run.points.at(-1);
  if (
    last &&
    last.segment === run.segment &&
    last.count < run.readingsPerPoint
  ) {
    run.points[run.points.length - 1] = mergePoints(last, reading);
  } else {
    run.points.push(reading);
  }
  run.lastAt = now;
  dropPointsBefore(run, now - WINDOW_MS);
  if (run.points.length > MAX_POINTS) {
    const merged = halvePoints(run.points);
    if (merged.length < run.points.length) {
      run.points = merged;
      run.readingsPerPoint *= 2;
    } else {
      // Un redémarrage par point (plantages en boucle) : rien à fusionner.
      dropPointsBefore(run, run.points[1].at);
    }
  }
}

/**
 * À appeler juste après un démarrage réussi que Nexum a décidé seul : la
 * courbe continue avec un repère, sinon le redémarrage effacerait la montée
 * qui l'a causé. ⚠️ Seulement si la courbe est celle du démarrage précédent :
 * un démarrage manuel planté avant sa première lecture reprendrait sinon
 * une courbe plus ancienne.
 */
export function continueRamRun(
  serverId: string,
  manager: ServerManager,
  cause: RamRestartCause,
): void {
  const run = runs.get(serverId);
  const startup = manager.getStartup();
  if (!run || !startup || run.startup !== startup.previousStartedAt) return;
  run.startup = startup.startedAt;
  // Le repère fait partie de la courbe avant même la lecture suivante.
  run.lastAt = startup.startedAt;
  run.segment++;
  run.restarts.push({ at: startup.startedAt, cause });
}

/**
 * `startup` : dernier démarrage du serveur, en cours ou terminé. Pas de
 * courbe d'une session plus ancienne si celle-ci n'a pas été mesurée.
 */
export function getRamHistory(
  serverId: string,
  startup: number | null,
  running: boolean,
): RamHistory | null {
  const run = runs.get(serverId);
  if (startup === null) return null;
  if (run?.startup !== startup) {
    if (!running) return null;
    return {
      startedAt: startup,
      lastAt: startup,
      points: [],
      restarts: [],
      truncated: false,
      peakGb: 0,
      averageGb: 0,
    };
  }
  const count = run.points.reduce((total, point) => total + point.count, 0);
  const sumGb = run.points.reduce((total, point) => total + point.sumGb, 0);
  return {
    startedAt: run.startedAt,
    lastAt: run.lastAt,
    points: run.points.map((point) => ({ at: point.at, ramGb: point.peakGb })),
    restarts: run.restarts,
    truncated: run.truncated,
    peakGb: run.points.reduce((peak, point) => Math.max(peak, point.peakGb), 0),
    averageGb: count > 0 ? sumGb / count : 0,
  };
}

/** Oublie les serveurs supprimés. */
export function pruneRamHistory(serverIds: Set<string>): void {
  for (const serverId of [...runs.keys()])
    if (!serverIds.has(serverId)) runs.delete(serverId);
}
