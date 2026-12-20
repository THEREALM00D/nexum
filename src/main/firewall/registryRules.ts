import { execFile } from "child_process";
import { promisify } from "util";
import type { FirewallProfile } from "../../shared/types";

const execFileAsync = promisify(execFile);

/** Règles locales du pare-feu, lisibles sans droits admin. */
export const RULES_KEY =
  "HKLM:\\SYSTEM\\CurrentControlSet\\Services\\SharedAccess\\Parameters\\FirewallPolicy\\FirewallRules";

// Séparateurs absents des règles (contrairement à `|`, tabulation ou saut de
// ligne d'une description)
const FIELD_SEPARATOR = "\u001f";
const RECORD_SEPARATOR = "\u001e";

// Octets UTF-8 écrits directement : la sortie console suit la page de codes
// de Windows et abîme les accents. `reg query` a le même défaut.
const READ_SCRIPT = `
$ErrorActionPreference = 'Stop'
$key = Get-Item '${RULES_KEY}'
$records = New-Object System.Collections.Generic.List[string]
$records.Add([string](New-Object -ComObject HNetCfg.FwPolicy2).CurrentProfileTypes)
foreach ($id in $key.GetValueNames()) {
  $value = [string]$key.GetValue($id)
  if ($value.Contains('|Dir=In|')) { $records.Add($id + [char]0x1f + $value) }
}
$bytes = [Text.Encoding]::UTF8.GetBytes([string]::Join([string][char]0x1e, $records))
$output = [Console]::OpenStandardOutput()
$output.Write($bytes, 0, $bytes.Length)
$output.Flush()
`;

export const PROFILE_BITS: Record<FirewallProfile, number> = {
  domain: 1,
  private: 2,
  public: 4,
};
const ALL_PROFILES = 7;

export interface PortRange {
  from: number;
  to: number;
}

/** Règle entrante du pare-feu de Windows. */
export interface WindowsRule {
  /** GUID contenu dans l'identifiant ; null : nommée par un script. */
  guid: string | null;
  name: string;
  action: "allow" | "block";
  enabled: boolean;
  protocols: ("TCP" | "UDP")[];
  /** null : tous les ports. */
  ports: PortRange[] | null;
  /** null : tous les programmes. */
  program: string | null;
  /** Masque `PROFILE_BITS`. */
  profiles: number;
  addressLimited: boolean;
}

export interface FirewallSnapshot {
  rules: WindowsRule[];
  /** Profils des réseaux connectés (masque `PROFILE_BITS`). */
  activeProfiles: number;
}

const GUID = /\{[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\}/i;

// Service ou application du Store : sans rapport avec un serveur de jeu
const SYSTEM_FIELDS = new Set(["Svc", "PFN", "LUOwn", "AppPkgId"]);
// Champs qui ne restreignent pas la règle. Tout autre champ (adresses,
// interface, utilisateur, port distant…) la compte comme limitée : on ne dit
// jamais « déjà ouvert » d'un port ouvert à une partie des joueurs seulement.
const NEUTRAL_FIELDS =
  /^(Action|Active|Dir|Protocol|Profile|App|LPort\w*|Name|Desc|EmbedCtxt|Edge|Defer)$/;

const PROTOCOLS: Record<string, ("TCP" | "UDP")[]> = {
  "6": ["TCP"],
  "17": ["UDP"],
};

function parsePorts(values: string[]): PortRange[] | null {
  if (values.length === 0) return null;
  return values.flatMap((value) => {
    // Mots-clés de Windows (RPC, IPHTTPSIn…) : pas un port de serveur
    const match = /^(\d+)(?:-(\d+))?$/.exec(value);
    if (!match) return [];
    return [{ from: Number(match[1]), to: Number(match[2] ?? match[1]) }];
  });
}

const expandVariables = (path: string): string =>
  path.replace(
    /%([^%]+)%/g,
    (variable, name: string) => process.env[name] ?? variable,
  );

/** null : règle système, action inconnue ou nom en ressource de Windows. */
export function parseRule(id: string, value: string): WindowsRule | null {
  const fields = value.split("|").flatMap((part) => {
    const equals = part.indexOf("=");
    return equals > 0
      ? [{ key: part.slice(0, equals), value: part.slice(equals + 1) }]
      : [];
  });
  if (fields.some((field) => SYSTEM_FIELDS.has(field.key))) return null;
  const first = (key: string) =>
    fields.find((field) => field.key === key)?.value;

  const name = first("Name") ?? "";
  const action = first("Action");
  if (name.startsWith("@") || (action !== "Allow" && action !== "Block"))
    return null;

  // Un champ par port, par plage (`LPort2_10=7777-7816`) et par profil
  const ports = fields.filter((field) => field.key.startsWith("LPort"));
  const profiles = fields
    .filter((field) => field.key === "Profile")
    .reduce(
      (mask, field) =>
        mask |
        (PROFILE_BITS[field.value.toLowerCase() as FirewallProfile] ?? 0),
      0,
    );
  const protocol = first("Protocol");
  const program = first("App");
  return {
    guid: GUID.exec(id)?.[0].toUpperCase() ?? null,
    name,
    action: action === "Allow" ? "allow" : "block",
    enabled: first("Active") === "TRUE",
    protocols:
      protocol === undefined ? ["TCP", "UDP"] : (PROTOCOLS[protocol] ?? []),
    ports: parsePorts(ports.map((field) => field.value)),
    program: program ? expandVariables(program) : null,
    profiles: profiles || ALL_PROFILES,
    addressLimited: fields.some((field) => !NEUTRAL_FIELDS.test(field.key)),
  };
}

/** Toutes les règles entrantes TCP / UDP, en une lecture (~0,5 s). */
export async function readFirewall(): Promise<FirewallSnapshot> {
  const { stdout } = await execFileAsync(
    "powershell",
    [
      "-NoProfile",
      "-NonInteractive",
      "-EncodedCommand",
      Buffer.from(READ_SCRIPT, "utf16le").toString("base64"),
    ],
    {
      timeout: 20000,
      windowsHide: true,
      maxBuffer: 32 * 1024 * 1024,
      encoding: "utf8",
    },
  );
  const [activeProfiles, ...records] = stdout.split(RECORD_SEPARATOR);
  return {
    activeProfiles: Number(activeProfiles) || ALL_PROFILES,
    rules: records.flatMap((record) => {
      const [id, value = ""] = record.split(FIELD_SEPARATOR);
      const rule = parseRule(id, value);
      return rule && rule.protocols.length > 0 ? [rule] : [];
    }),
  };
}
