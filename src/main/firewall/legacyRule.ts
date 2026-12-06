import { execFile } from "child_process";
import { promisify } from "util";
import type { FirewallNamedRule } from "../../shared/types";
import { isValidNamedRule } from "./ruleCommands";

const execFileAsync = promisify(execFile);

type PortCheck = Pick<FirewallNamedRule, "port" | "protocol"> & {
  name: string;
};

/**
 * Pour chaque règle, vrai si une règle de ce nom ouvre ce port dans ce
 * protocole. Sert aux anciennes règles sans port dans le nom (deux serveurs
 * du même jeu partageaient le même nom) : seule celle du bon port compte.
 *
 * PowerShell plutôt que netsh : `netsh … show rule` n'a pas de filtre de port
 * et répond dans la langue de Windows. Un seul PowerShell pour tout le lot
 * (~2 s chacun), qui écrit un chiffre par règle (`1` / `0`). Les noms sont
 * déjà validés par `isValidRule` (aucune apostrophe).
 */
async function legacyRulesOpenPorts(checks: PortCheck[]): Promise<boolean[]> {
  if (checks.length === 0) return [];
  const tests = checks.map(
    ({ name, port, protocol }) =>
      `$filters = Get-NetFirewallRule -DisplayName '${name}' -ErrorAction SilentlyContinue | Get-NetFirewallPortFilter; ` +
      `if ($filters | Where-Object { $_.Protocol -eq '${protocol}' -and @($_.LocalPort) -contains '${port}' }) { $out += '1' } else { $out += '0' }`,
  );
  const script = `$ProgressPreference = 'SilentlyContinue'; $out = ''; ${tests.join("; ")}; [Console]::Out.Write($out)`;
  const encoded = Buffer.from(script, "utf16le").toString("base64");
  try {
    const { stdout } = await execFileAsync(
      "powershell",
      ["-NoProfile", "-NonInteractive", "-EncodedCommand", encoded],
      { timeout: 20000, windowsHide: true },
    );
    const digits = stdout.trim();
    return checks.map((_check, index) => digits[index] === "1");
  } catch (error) {
    console.error("[FirewallManager] legacyRulesOpenPorts:", error);
    return checks.map(() => false);
  }
}

/**
 * État de chaque règle d'un jeu, dans l'ordre reçu : son nom existe, ou son
 * ancien nom sans port existe et ouvre ce port (sinon c'est la règle d'un
 * autre serveur). PowerShell n'est lancé que s'il reste une ancienne règle.
 */
export async function checkNamedRules(
  rules: FirewallNamedRule[],
  ruleExists: (name: string) => Promise<boolean>,
): Promise<boolean[]> {
  if (!rules.every(isValidNamedRule)) return rules.map(() => false);
  const active = await Promise.all(rules.map((rule) => ruleExists(rule.name)));
  const legacyFound = await Promise.all(
    rules.map((rule, index) =>
      !active[index] && rule.legacyName ? ruleExists(rule.legacyName) : false,
    ),
  );
  const legacyRules = rules.filter((_rule, index) => legacyFound[index]);
  const opens = await legacyRulesOpenPorts(
    legacyRules.map((rule) => ({
      name: rule.legacyName ?? rule.name,
      port: rule.port,
      protocol: rule.protocol,
    })),
  );
  return rules.map((rule, index) => {
    if (active[index]) return true;
    const legacyIndex = legacyRules.indexOf(rule);
    return legacyIndex >= 0 && opens[legacyIndex];
  });
}
