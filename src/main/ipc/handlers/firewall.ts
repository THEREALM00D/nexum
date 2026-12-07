import { ipcMain } from "electron/main";
import type { IpcContext } from "../context";
import type { FirewallNamedRule } from "../../../shared/types";

type Protocol = "TCP" | "UDP";

export function registerFirewallHandlers(ctx: IpcContext): void {
  ipcMain.handle("firewall:isAdmin", () => ctx.firewall.isAdmin());

  // État des règles d'un jeu (anciennes règles sans port comprises)
  ipcMain.handle("firewall:checkNamedRules", (_, rules: FirewallNamedRule[]) =>
    ctx.firewall.checkNamedRules(rules),
  );

  // Opérations groupées : une seule invite UAC pour tout le lot
  ipcMain.handle("firewall:applyNamedRules", (_, rules: FirewallNamedRule[]) =>
    ctx.firewall.applyNamedRules(rules),
  );
  ipcMain.handle("firewall:removeNamedRules", (_, rules: FirewallNamedRule[]) =>
    ctx.firewall.removeNamedRules(rules),
  );
  ipcMain.handle("firewall:listCustomRules", () =>
    ctx.firewall.listCustomRules(),
  );

  ipcMain.handle(
    "firewall:createCustomRule",
    (_, name: string, port: number, protocol: Protocol) =>
      ctx.firewall.createCustomRule(name, port, protocol),
  );

  ipcMain.handle(
    "firewall:deleteCustomRule",
    (_, name: string, protocol: Protocol) =>
      ctx.firewall.deleteCustomRule(name, protocol),
  );
}
