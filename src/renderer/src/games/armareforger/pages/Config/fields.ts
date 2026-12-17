import type { FieldGroup } from "../../../../components/config/types";
import {
  ARMA_REFORGER_LIMITS as LIMITS,
  ARMA_REFORGER_SCENARIOS,
} from "@shared/armaReforgerConfig";

// Scénarios officiels sous le nom du jeu (non traduit). Un scénario de mod
// se tape par son ID (`ComboInput`) ; le main vérifie le format.
const SCENARIO_OPTIONS = ARMA_REFORGER_SCENARIOS.map((scenario) => ({
  value: scenario.id,
  label: scenario.name,
}));

const distance = (range: { min: number; max: number }) => ({
  type: "number" as const,
  min: range.min,
  max: range.max,
  step: 100,
});

export const FIELD_GROUPS: FieldGroup[] = [
  {
    labelKey: "armaReforgerConfig.groups.server",
    fields: [
      { key: "name", type: "text", required: true },
      {
        key: "scenarioId",
        type: "combo",
        options: SCENARIO_OPTIONS,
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
