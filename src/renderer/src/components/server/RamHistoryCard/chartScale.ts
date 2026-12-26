import { startOfDay } from "date-fns";

const MINUTE_MS = 60_000;
export const DAY_MS = 24 * 60 * MINUTE_MS;

const GB_STEPS = [1, 2, 3, 4, 5, 10, 20, 40, 80, 160, 320];
const MAX_GB_STEPS = 5;
/** Serveur léger : pas d'échelle si serrée qu'une variation paraisse énorme. */
const MIN_SCALE_GB = 4;

/** Graduations de 0 au-dessus de `highestGb` (pic ou limite), au plus 5 pas. */
export function ramTicks(highestGb: number): number[] {
  const top = Math.max(highestGb, MIN_SCALE_GB) * 1.08;
  const step =
    GB_STEPS.find((candidate) => Math.ceil(top / candidate) <= MAX_GB_STEPS) ??
    Math.ceil(top / MAX_GB_STEPS);
  return Array.from(
    { length: Math.ceil(top / step) + 1 },
    (_, index) => index * step,
  );
}

const TIME_STEPS_MINUTES = [5, 10, 15, 30, 60, 120, 180, 360, 720, 1440, 2880];
const MAX_TIME_TICKS = 6;
/**
 * Pas de graduation trop près du début et de la fin, toujours affichés : le
 * libellé est plus large avec le jour (« jeu. 16:07 »).
 */
const EDGE_RATIO = 0.08;
const EDGE_RATIO_WITH_DAY = 0.12;

/** Début, heures rondes (heure locale), fin. */
export function timeTicks(
  startAt: number,
  endAt: number,
  withDay: boolean,
): number[] {
  const duration = endAt - startAt;
  const edge = withDay ? EDGE_RATIO_WITH_DAY : EDGE_RATIO;
  const stepMinutes =
    TIME_STEPS_MINUTES.find(
      (candidate) => duration / (candidate * MINUTE_MS) <= MAX_TIME_TICKS,
    ) ?? 2880;
  const midnight = startOfDay(startAt);
  const ticks = [startAt];
  for (let minutes = 0; ; minutes += stepMinutes) {
    // Heure locale et non une durée ajoutée : reste ronde après un
    // changement d'heure.
    const tick = new Date(midnight).setHours(0, minutes);
    if (tick >= endAt) break;
    const ratio = (tick - startAt) / duration;
    if (ratio > edge && ratio < 1 - edge) ticks.push(tick);
  }
  return [...ticks, endAt];
}
