import type { ArmaReforgerModScenarioOption } from "@shared/types";
import type {
  FieldGroup,
  SelectOption,
} from "../../../../components/config/types";
import {
  ARMA_REFORGER_LIMITS as LIMITS,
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
      {
        key: "launchArguments",
        type: "launchArguments",
        gameType: "armareforger",
      },
    ],
  },
];
