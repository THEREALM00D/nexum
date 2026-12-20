// Codes d'erreur renvoyés au renderer, traduits par `firewallErrorMessage`
// (components/firewall/useNamedRulesFirewall.ts).
export const FW_ERROR = {
  uacCancelled: "UAC_CANCELLED",
  invalidRule: "INVALID_RULE",
  notApplied: "NOT_APPLIED",
  rulesChanged: "RULES_CHANGED",
  tooManyRules: "TOO_MANY_RULES",
  scanFailed: "SCAN_FAILED",
} as const;

export type FirewallResult = { success: boolean; error?: string };
