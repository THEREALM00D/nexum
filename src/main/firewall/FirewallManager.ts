import type Store from "electron-store";
import type { FirewallNamedRule } from "../../shared/types";
import {
  mergeImportedRules,
  sameRule,
  withRule,
  withoutRule,
} from "./customRules";
import { FW_ERROR, type FirewallResult as Result } from "./firewallErrors";
import { applyNetsh, isAdmin } from "./netshBatch";
import { allRemoved, checkNamedRules, customRulesActive } from "./ruleState";
import {
  addCmd,
  deleteCmd,
  isValidNamedRule,
  isValidRule,
  legacyDeleteCmds,
  type RuleToRemove,
} from "./ruleCommands";

// Utilisé par l'import des réglages (`transfer/settingsTransfer.ts`)
export { isValidRule };

export interface FirewallPort {
  name: string;
  port: number;
  protocol: "TCP" | "UDP";
  active: boolean;
}

interface FWStore {
  customRules: FirewallNamedRule[];
}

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

  isAdmin(): Promise<boolean> {
    return isAdmin();
  }

  /** État de chaque règle d'un jeu, dans l'ordre reçu (`ruleState.ts`). */
  checkNamedRules(rules: FirewallNamedRule[]): Promise<boolean[]> {
    return checkNamedRules(rules);
  }

  // Crée (ou recrée) plusieurs règles en un seul lot — une seule invite UAC.
  // L'ancienne règle sans port de ce même port est remplacée.
  async applyNamedRules(rules: FirewallNamedRule[]): Promise<Result> {
    if (!rules.every(isValidNamedRule))
      return { success: false, error: FW_ERROR.invalidRule };
    return applyNetsh(
      rules.flatMap((rule) => [
        ...legacyDeleteCmds(rule),
        deleteCmd(rule.name, rule.protocol),
        addCmd(rule.name, rule.port, rule.protocol),
      ]),
      async () => (await checkNamedRules(rules, true)).every(Boolean),
    );
  }

  // Supprime plusieurs règles en un seul lot — une seule invite UAC
  async removeNamedRules(rules: RuleToRemove[]): Promise<Result> {
    if (!rules.every(isValidNamedRule))
      return { success: false, error: FW_ERROR.invalidRule };
    return applyNetsh(
      rules.flatMap((rule) => [
        deleteCmd(rule.name, rule.protocol),
        ...legacyDeleteCmds(rule),
      ]),
      () => allRemoved(rules),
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
    const active = await customRulesActive(stored);
    return stored.map(({ name, port, protocol }, index) => ({
      name,
      port,
      protocol,
      active: active[index],
    }));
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
