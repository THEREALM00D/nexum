import { exec } from "child_process";
import { promisify } from "util";
import type Store from "electron-store";
import type { FirewallNamedRule } from "../../shared/types";
import {
  mergeImportedRules,
  sameRule,
  withRule,
  withoutRule,
} from "./customRules";
import { checkNamedRules } from "./legacyRule";
import {
  addCmd,
  deleteCmd,
  gameRuleOf,
  isValidNamedRule,
  isValidRule,
  legacyDeleteCmds,
  type RuleToRemove,
} from "./ruleCommands";

// Utilisé par l'import des réglages (`transfer/settingsTransfer.ts`)
export { isValidRule };

const execAsync = promisify(exec);

export interface FirewallPort {
  name: string;
  port: number;
  protocol: "TCP" | "UDP";
  active: boolean;
}

interface FWStore {
  customRules: FirewallNamedRule[];
}

type Result = { success: boolean; error?: string };

// Codes d'erreur renvoyés au renderer (traduits côté UI, voir
// components/firewall/firewallError.ts).
export const FW_ERROR = {
  uacCancelled: "UAC_CANCELLED",
  invalidRule: "INVALID_RULE",
  notApplied: "NOT_APPLIED",
} as const;

export class FirewallManager {
  // electron-store est en ESM pur depuis la v9 — chargé dynamiquement (seul
  // moyen depuis notre process main en CJS) et mis en cache après le premier
  // appel, car un champ de classe ne peut pas être initialisé par un await.
  private storePromise: Promise<Store<FWStore>> | null = null;

  private getStore(): Promise<Store<FWStore>> {
    if (!this.storePromise) {
      this.storePromise = import("electron-store").then(
        ({ default: StoreClass }) =>
          new StoreClass<FWStore>({
            name: "firewall",
            defaults: { customRules: [] },
          }),
      );
    }
    return this.storePromise;
  }

  async isAdmin(): Promise<boolean> {
    try {
      await execAsync("net session", { timeout: 3000 });
      return true;
    } catch {
      return false;
    }
  }

  // Exécute un lot de commandes netsh. L'app ne tourne plus en admin : si
  // besoin, tout le lot passe par UN processus élevé (une seule invite UAC
  // pour « Tout appliquer », pas une par règle). La sortie d'un processus
  // élevé n'est pas récupérable : `apply()` vérifie ensuite le résultat
  // (`verify`). Les échecs de `delete` (règle absente) sont ignorés.
  private async runNetsh(cmds: string[]): Promise<void> {
    if (cmds.length === 0) return;
    if (await this.isAdmin()) {
      for (const cmd of cmds) {
        await execAsync(cmd, { timeout: 10000 }).catch((err) => {
          if (!cmd.includes(" delete rule ")) throw err;
        });
      }
      return;
    }
    // PowerShell via -EncodedCommand : évite d'imbriquer les guillemets de
    // netsh dans ceux de cmd puis de PowerShell. Les apostrophes sont
    // doublées pour la chaîne PowerShell entre apostrophes.
    const batch = cmds.join(" & ").replace(/'/g, "''");
    const ps =
      `$ErrorActionPreference = 'Stop'; ` +
      `Start-Process -FilePath 'cmd.exe' -ArgumentList '/c ${batch}' ` +
      `-Verb RunAs -WindowStyle Hidden -Wait`;
    const encoded = Buffer.from(ps, "utf16le").toString("base64");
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

  // Lance le lot puis vérifie le résultat (`verify` : tout est en place)
  private async apply(
    cmds: string[],
    verify: () => Promise<boolean>,
  ): Promise<Result> {
    try {
      await this.runNetsh(cmds);
    } catch (error) {
      const message = (error as Error).message;
      return {
        success: false,
        error: message === FW_ERROR.uacCancelled ? message : String(error),
      };
    }
    if (!(await verify()))
      return { success: false, error: FW_ERROR.notApplied };
    return { success: true };
  }

  /** État de chaque règle d'un jeu, dans l'ordre reçu (`legacyRule.ts`). */
  async checkNamedRules(rules: FirewallNamedRule[]): Promise<boolean[]> {
    return checkNamedRules(rules, (name) => this.ruleExists(name));
  }

  private async ruleExists(name: string): Promise<boolean> {
    if (!isValidRule(name)) return false;
    try {
      const { stdout } = await execAsync(
        `netsh advfirewall firewall show rule name="${name}"`,
        { timeout: 5000 },
      );
      return !stdout.includes("No rules match");
    } catch (err: unknown) {
      const out = String((err as { stdout?: string })?.stdout ?? "");
      if (out.includes("No rules match")) return false;
      console.error("[FirewallManager] ruleExists:", name, err);
      return false;
    }
  }

  // Crée (ou recrée) plusieurs règles en un seul lot — une seule invite UAC.
  // L'ancienne règle sans port de ce même port est remplacée.
  async applyNamedRules(rules: FirewallNamedRule[]): Promise<Result> {
    if (!rules.every(isValidNamedRule))
      return { success: false, error: FW_ERROR.invalidRule };
    return this.apply(
      rules.flatMap((rule) => [
        ...legacyDeleteCmds(rule),
        deleteCmd(rule.name, rule.protocol),
        addCmd(rule.name, rule.port, rule.protocol),
      ]),
      async () => {
        for (const rule of rules)
          if (!(await this.ruleExists(rule.name))) return false;
        return true;
      },
    );
  }

  // Supprime plusieurs règles en un seul lot — une seule invite UAC
  async removeNamedRules(rules: RuleToRemove[]): Promise<Result> {
    if (!rules.every(isValidNamedRule))
      return { success: false, error: FW_ERROR.invalidRule };
    return this.apply(
      rules.flatMap((rule) => [
        deleteCmd(rule.name, rule.protocol),
        ...legacyDeleteCmds(rule),
      ]),
      async () => {
        // Règles d'un jeu (nom propre à un protocole) : plus actives du tout
        const gameRules = rules.flatMap(gameRuleOf);
        const states = await this.checkNamedRules(gameRules);
        if (states.some(Boolean)) return false;
        // Règle perso : son nom peut exister dans l'autre protocole, on ne
        // vérifie l'absence que si le protocole n'est pas précisé.
        for (const rule of rules)
          if (!rule.protocol && (await this.ruleExists(rule.name)))
            return false;
        return true;
      },
    );
  }

  async createCustomRule(
    name: string,
    port: number,
    protocol: "TCP" | "UDP",
  ): Promise<Result> {
    const result = await this.applyNamedRules([{ name, port, protocol }]);
    if (result.success) {
      const store = await this.getStore();
      const rule = { name, port, protocol };
      store.set("customRules", withRule(store.get("customRules"), rule));
    }
    return result;
  }

  async deleteCustomRule(
    name: string,
    protocol: "TCP" | "UDP",
  ): Promise<Result> {
    const result = await this.removeNamedRules([{ name, protocol }]);
    if (result.success) {
      const store = await this.getStore();
      const stored = store.get("customRules");
      store.set("customRules", withoutRule(stored, name, protocol));
    }
    return result;
  }

  async listCustomRules(): Promise<FirewallPort[]> {
    const store = await this.getStore();
    const stored = store.get("customRules");
    return Promise.all(
      stored.map(async (r) => ({
        name: r.name,
        port: r.port,
        protocol: r.protocol,
        active: await this.ruleExists(r.name),
      })),
    );
  }

  /** Règles perso enregistrées, sans interroger netsh (export des réglages). */
  async getCustomRules(): Promise<FirewallNamedRule[]> {
    const store = await this.getStore();
    return store.get("customRules").map(({ name, port, protocol }) => ({
      name,
      port,
      protocol,
    }));
  }

  /**
   * Import des réglages : ajoute les règles perso à la liste, sans toucher au
   * pare-feu de Windows (voir `mergeImportedRules`). Règle invalide (fichier
   * modifié à la main) écartée. Renvoie les règles à appliquer si demandé.
   */
  async addCustomRules(
    rules: FirewallNamedRule[],
  ): Promise<FirewallNamedRule[]> {
    const valid = rules.filter(
      (rule, index) =>
        isValidRule(rule.name, rule.port, rule.protocol) &&
        rules.findIndex(sameRule(rule)) === index,
    );
    const store = await this.getStore();
    const { next, toApply } = mergeImportedRules(
      store.get("customRules"),
      valid,
    );
    if (next) store.set("customRules", next);
    return toApply;
  }
}
