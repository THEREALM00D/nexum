import { GAME_SECTION, GUS_SECTION, type ArkSettingGroup } from "./types";

const gus = (key: string) => `gus:${GUS_SECTION}:${key}`;
const game = (key: string) => `game:${GAME_SECTION}:${key}`;

/**
 * Onglet Essentiels de la page Config ARK : les réglages les plus modifiés,
 * par thème. Ce sont des identifiants du catalogue (`arkSettingId`) : ils
 * passent par le même brouillon que Réglages de jeu, jamais par une copie.
 */
export const ARK_ESSENTIALS: { group: ArkSettingGroup; ids: string[] }[] = [
  {
    group: "rates",
    ids: [
      gus("XPMultiplier"),
      gus("TamingSpeedMultiplier"),
      gus("HarvestAmountMultiplier"),
      gus("ResourcesRespawnPeriodMultiplier"),
      gus("ItemStackSizeMultiplier"),
    ],
  },
  {
    group: "creatures",
    ids: [
      gus("DinoCountMultiplier"),
      gus("MaxTamedDinos"),
      gus("AllowFlyerCarryPvE"),
    ],
  },
  {
    group: "breeding",
    ids: [
      game("MatingIntervalMultiplier"),
      game("EggHatchSpeedMultiplier"),
      game("BabyMatureSpeedMultiplier"),
      game("BabyCuddleIntervalMultiplier"),
    ],
  },
  {
    group: "players",
    ids: [
      gus("PlayerCharacterFoodDrainMultiplier"),
      gus("PlayerCharacterWaterDrainMultiplier"),
      gus("StructureDamageMultiplier"),
    ],
  },
  {
    group: "world",
    ids: [
      gus("DayCycleSpeedScale"),
      gus("DayTimeSpeedScale"),
      gus("NightTimeSpeedScale"),
    ],
  },
  {
    group: "interface",
    ids: [
      gus("ServerCrosshair"),
      gus("AllowThirdPersonPlayer"),
      gus("ShowMapPlayerLocation"),
    ],
  },
];

/** Les deux clés qui donnent le niveau max des créatures sauvages. */
export const WILD_LEVEL_IDS = {
  offset: gus("DifficultyOffset"),
  override: gus("OverrideOfficialDifficulty"),
};

// D'après le wiki ARK (non vérifiable sans client) : difficulté =
// DifficultyOffset × (OverrideOfficialDifficulty − 0,5) + 0,5, niveau max =
// 30 × difficulté. Avec DifficultyOffset = 1, niveau = 30 × Override.
const LEVELS_PER_DIFFICULTY = 30;

/**
 * Niveau max affiché, ou `null` si Override n'est pas réglé (0 ou vide :
 * le jeu garde sa difficulté par défaut).
 */
export function maxWildLevel(offset: string, override: string): number | null {
  const overrideValue = Number(override);
  if (!override || !Number.isFinite(overrideValue) || overrideValue <= 0)
    return null;
  const offsetValue = offset === "" ? 1 : Number(offset);
  if (!Number.isFinite(offsetValue)) return null;
  const difficulty = offsetValue * (overrideValue - 0.5) + 0.5;
  return Math.round(LEVELS_PER_DIFFICULTY * difficulty);
}

/** Valeur d'Override pour un niveau max, avec DifficultyOffset = 1. */
export const overrideForLevel = (level: number): string =>
  String(Math.round((level / LEVELS_PER_DIFFICULTY) * 10000) / 10000);
