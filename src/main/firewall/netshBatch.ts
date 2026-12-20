import { exec } from "child_process";
import { promisify } from "util";
import { FW_ERROR, type FirewallResult } from "./firewallErrors";

const execAsync = promisify(exec);

export async function isAdmin(): Promise<boolean> {
  try {
    await execAsync("net session", { timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

// Exécute un lot de commandes netsh. L'app ne tourne pas en admin : si
// besoin, tout le lot passe par UN processus élevé (une seule invite UAC
// pour « Tout appliquer », pas une par règle). La sortie d'un processus
// élevé n'est pas récupérable : `applyNetsh` vérifie ensuite le résultat
// (`verify`). Les échecs de `delete` (règle absente) sont ignorés.
async function runNetsh(commands: string[]): Promise<void> {
  if (commands.length === 0) return;
  if (await isAdmin()) {
    for (const command of commands) {
      await execAsync(command, { timeout: 10000 }).catch((error) => {
        if (!command.includes(" delete rule ")) throw error;
      });
    }
    return;
  }
  // PowerShell via -EncodedCommand : évite d'imbriquer les guillemets de
  // netsh dans ceux de cmd puis de PowerShell. Les apostrophes sont
  // doublées pour la chaîne PowerShell entre apostrophes.
  const batch = commands.join(" & ").replace(/'/g, "''");
  const script =
    `$ErrorActionPreference = 'Stop'; ` +
    `Start-Process -FilePath 'cmd.exe' -ArgumentList '/c ${batch}' ` +
    `-Verb RunAs -WindowStyle Hidden -Wait`;
  const encoded = Buffer.from(script, "utf16le").toString("base64");
  try {
    await execAsync(
      `powershell -NoProfile -NonInteractive -EncodedCommand ${encoded}`,
      { timeout: 120000 },
    );
  } catch {
    // Seule cause réaliste : l'utilisateur a refusé l'invite UAC
    throw new Error(FW_ERROR.uacCancelled);
  }
}

/** Lance le lot puis vérifie le résultat (`verify` : tout est en place). */
export async function applyNetsh(
  commands: string[],
  verify: () => Promise<boolean>,
): Promise<FirewallResult> {
  try {
    await runNetsh(commands);
  } catch (error) {
    const message = (error as Error).message;
    return {
      success: false,
      error: message === FW_ERROR.uacCancelled ? message : String(error),
    };
  }
  if (!(await verify())) return { success: false, error: FW_ERROR.notApplied };
  return { success: true };
}
