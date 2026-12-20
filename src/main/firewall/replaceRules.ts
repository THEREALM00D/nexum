import { execFile } from "child_process";
import { promisify } from "util";
import type { FirewallNamedRule } from "../../shared/types";
import { RULES_KEY, type FirewallSnapshot } from "./registryRules";
import { addCmd, deleteCmd, legacyDeleteCmds } from "./ruleCommands";
import { listsPort } from "./ruleMatch";

const execFileAsync = promisify(execFile);

const STRICT_GUID = /^\{[0-9A-F]{8}(?:-[0-9A-F]{4}){3}-[0-9A-F]{12}\}$/;

/** Au-delà, la ligne de commande élevée dépasserait la limite de Windows. */
export const MAX_REPLACED_RULES = 200;

export const areValidIds = (ids: string[]): boolean =>
  ids.length > 0 && ids.every((id) => STRICT_GUID.test(id));

/**
 * Script exécuté avec les droits admin : crée les règles de Nexum, puis
 * supprime les autres. ⚠️ Rien d'autre que des GUID et des règles validées
 * (`isValidNamedRule`) n'y entre : le nom ou l'identifiant complet d'une règle
 * étrangère contient un texte libre (chemin, `'`, `&`…), que le script relit
 * lui-même dans le registre. Création d'abord : si elle échoue, rien n'est
 * supprimé et le serveur reste joignable. `PSModulePath` : pas de module du
 * dossier de l'utilisateur dans un processus élevé.
 */
export function buildReplaceScript(
  ids: string[],
  rulesToCreate: FirewallNamedRule[],
): string {
  return [
    "$ErrorActionPreference = 'Stop'",
    `$env:PSModulePath = "$PSHOME\\Modules"`,
    ...rulesToCreate.flatMap((rule) => [
      ...legacyDeleteCmds(rule),
      deleteCmd(rule.name, rule.protocol),
      addCmd(rule.name, rule.port, rule.protocol),
      "if ($LASTEXITCODE -ne 0) { exit 2 }",
    ]),
    `$guids = @(${ids.map((id) => `'${id}'`).join(",")})`,
    `$names = (Get-Item '${RULES_KEY}').GetValueNames() | Where-Object { $_ -match '\\{[0-9A-Fa-f-]{36}\\}' -and $guids -contains $Matches[0] }`,
    // `-Name` accepte des jokers : un chemin peut contenir des crochets
    "foreach ($name in $names) { Remove-NetFirewallRule -Name ([WildcardPattern]::Escape($name)) -ErrorAction Continue }",
  ].join("\n");
}

/**
 * Lance le script, avec une seule invite UAC si Nexum n'est pas admin. Rejette
 * si l'invite est refusée ; un échec du script lui-même se voit à la
 * vérification qui suit (sa sortie n'est pas récupérable).
 */
export async function runElevatedScript(
  script: string,
  isAdmin: boolean,
): Promise<void> {
  const encoded = Buffer.from(script, "utf16le").toString("base64");
  const options = { timeout: 300000, windowsHide: true };
  const base = ["-NoProfile", "-NonInteractive"];
  if (isAdmin) {
    await execFileAsync(
      "powershell",
      [...base, "-EncodedCommand", encoded],
      options,
    ).catch((error) => console.error("[FirewallManager] replace:", error));
    return;
  }
  // Base64 : aucun caractère à protéger dans la chaîne PowerShell
  await execFileAsync(
    "powershell",
    [
      ...base,
      "-Command",
      "$ErrorActionPreference = 'Stop'; " +
        "Start-Process -FilePath 'powershell.exe' " +
        `-ArgumentList '${base.join(" ")} -EncodedCommand ${encoded}' ` +
        "-Verb RunAs -WindowStyle Hidden -Wait",
    ],
    options,
  );
}

/** Règles supprimées disparues, et règles de Nexum en place. */
export const isReplaced = (
  ids: string[],
  rulesToCreate: FirewallNamedRule[],
  { rules }: FirewallSnapshot,
): boolean =>
  !rules.some((rule) => rule.guid !== null && ids.includes(rule.guid)) &&
  rulesToCreate.every((created) =>
    rules.some(
      (rule) =>
        rule.name === created.name &&
        rule.action === "allow" &&
        rule.enabled &&
        listsPort(rule, created),
    ),
  );
