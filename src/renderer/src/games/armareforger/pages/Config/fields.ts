import type { ArmaReforgerModScenarioOption } from "@shared/types";
import type {
  FieldGroup,
  SelectOption,
} from "../../../../components/config/types";
import {
  ARMA_REFORGER_LIMITS as LIMITS,
  ARMA_REFORGER_PLATFORMS,
  ARMA_REFORGER_SCENARIOS,
} from "@shared/armaReforgerConfig";

// Scénarios officiels sous le nom du jeu (non traduit), puis ceux des mods
// actifs (page Mods), « Nom (Mod) ». Un autre scénario se tape par son ID
// (`ComboInput`) ; le main vérifie le format.
const OFFICIAL_SCENARIOS: SelectOption[] = ARMA_REFORGER_SCENARIOS.map(
  (scenario) => ({ value: scenario.id, label: scenario.name }),
);

// `ComboInput` retrouve la valeur par le libellé : deux scénarios du même
// nom dans un mod sont distingués par leur fichier (« Missions/….conf »).
function scenarioOptions(
  modScenarios: ArmaReforgerModScenarioOption[],
): SelectOption[] {
  const labels = new Map(
    OFFICIAL_SCENARIOS.map((option) => [option.value, option.label]),
  );
  const usedLabels = new Set(labels.values());
  for (const { id, name, modName } of modScenarios) {
    if (labels.has(id)) continue;
    const label = `${name} (${modName})`;
    const unique = usedLabels.has(label)
      ? `${label} — ${id.replace(/^\{[^}]*\}/, "")}`
      : label;
    labels.set(id, unique);
    usedLabels.add(unique);
  }
  return [...labels].map(([value, label]) => ({ value, label }));
}

const platform = (name: string): SelectOption => ({
  value: name,
  labelKey: `armaReforgerConfig.platforms.${name}`,
});

// Une seule plateforme ou toutes : le serveur refuse deux plateformes sans
// crossplay. Une paire déjà dans le fichier s'affiche telle quelle.
const PLATFORM_OPTIONS: SelectOption[] = [
  { value: "", labelKey: "armaReforgerConfig.platforms.default" },
  ...ARMA_REFORGER_PLATFORMS.map(platform),
  {
    value: ARMA_REFORGER_PLATFORMS.join(","),
    labelKey: "armaReforgerConfig.platforms.all",
  },
];

const distance = (range: { min: number; max: number }) => ({
  type: "number" as const,
  min: range.min,
  max: range.max,
  step: 100,
});

export const fieldGroups = (
  modScenarios: ArmaReforgerModScenarioOption[],
): FieldGroup[] => [
  {
    labelKey: "armaReforgerConfig.groups.server",
    fields: [
      { key: "name", type: "text", required: true },
      {
        key: "scenarioId",
        type: "combo",
        options: scenarioOptions(modScenarios),
        required: true,
      },
      {
        key: "maxPlayers",
        type: "number",
        min: LIMITS.maxPlayers.min,
        max: LIMITS.maxPlayers.max,
        step: 1,
      },
      { key: "visible", type: "boolean" },
      { key: "crossPlatform", type: "boolean" },
      { key: "supportedPlatforms", type: "select", options: PLATFORM_OPTIONS },
      { key: "modsRequiredByDefault", type: "boolean" },
    ],
  },
  {
    labelKey: "armaReforgerConfig.groups.access",
    fields: [
      { key: "password", type: "text" },
      { key: "passwordAdmin", type: "text" },
      { key: "admins", type: "text", multiline: true },
    ],
  },
  {
    labelKey: "armaReforgerConfig.groups.gameplay",
    fields: [
      { key: "disableThirdPerson", type: "boolean" },
      { key: "VONCanTransmitCrossFaction", type: "boolean" },
      { key: "battlEye", type: "boolean" },
      {
        key: "serverMaxViewDistance",
        ...distance(LIMITS.serverMaxViewDistance),
      },
      { key: "networkViewDistance", ...distance(LIMITS.networkViewDistance) },
      {
        key: "serverMinGrassDistance",
        type: "number",
        min: 0,
        max: LIMITS.serverMinGrassDistance.max,
        step: 10,
      },
      { key: "VONDisableUI", type: "boolean" },
      { key: "VONDisableDirectSpeechUI", type: "boolean" },
      { key: "fastValidation", type: "boolean" },
    ],
  },
  {
    labelKey: "armaReforgerConfig.groups.ai",
    fields: [
      { key: "aiLimit", type: "number", min: -1, step: 1 },
      { key: "disableAI", type: "boolean" },
    ],
  },
  {
    labelKey: "armaReforgerConfig.groups.players",
    fields: [
      {
        key: "joinQueueMaxSize",
        type: "number",
        ...LIMITS.joinQueueMaxSize,
        step: 1,
      },
      {
        key: "slotReservationTimeout",
        type: "number",
        ...LIMITS.slotReservationTimeout,
        step: 5,
      },
      { key: "playerSaveTime", type: "number", min: 0, step: 10 },
      { key: "lobbyPlayerSynchronise", type: "boolean" },
    ],
  },
  {
    labelKey: "armaReforgerConfig.groups.persistence",
    fields: [
      {
        key: "autoSaveInterval",
        type: "number",
        ...LIMITS.autoSaveInterval,
        step: 1,
      },
      { key: "hiveId", type: "number", ...LIMITS.hiveId, step: 1 },
    ],
  },
  {
    labelKey: "armaReforgerConfig.groups.network",
    fields: [
      { key: "bindPort", type: "number" },
      { key: "publicPort", type: "number" },
      { key: "publicAddress", type: "text" },
      { key: "a2sPort", type: "number" },
    ],
  },
  {
    labelKey: "armaReforgerConfig.groups.advanced",
    fields: [
      { key: "disableServerShutdown", type: "boolean" },
      { key: "disableCrashReporter", type: "boolean" },
      { key: "disableNavmeshStreaming", type: "boolean" },
      { key: "bindAddress", type: "text" },
      { key: "a2sAddress", type: "text" },
      {
        key: "launchArguments",
        type: "launchArguments",
        gameType: "armareforger",
      },
    ],
  },
];
