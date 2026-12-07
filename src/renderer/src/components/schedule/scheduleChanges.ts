import type { RestartConfig, WildDinosConfig } from "@shared/types";

const same = (first: unknown, second: unknown) =>
  JSON.stringify(first) === JSON.stringify(second);

/**
 * Nombre de réglages modifiés depuis le dernier enregistrement : un par champ
 * de `RestartConfig`, et un par réglage des créatures sauvages (ARK), qui
 * sont des cases distinctes sur la page.
 */
export function countScheduleChanges(
  saved: RestartConfig,
  current: RestartConfig,
): number {
  const keys = Object.keys(current) as (keyof RestartConfig)[];
  const dinoKeys = Object.keys(current.wildDinos) as (keyof WildDinosConfig)[];
  const changedFields = keys.filter(
    (key) => key !== "wildDinos" && !same(saved[key], current[key]),
  ).length;
  const changedDinos = dinoKeys.filter(
    (key) => !same(saved.wildDinos[key], current.wildDinos[key]),
  ).length;
  return changedFields + changedDinos;
}
