import { ipcMain } from "electron/main";
import type { IpcContext } from "../context";
import type { FirewallNamedRule } from "../../../shared/types";
import type { ScanRequest } from "../../firewall/existingRules";
import {
  replaceExistingRules,
  scanExistingRules,
} from "../../firewall/existingRulesActions";
import { readServerPorts } from "../../server/startServer";
import { AppError } from "../../utils/appError";

type Protocol = "TCP" | "UDP";

/** Serveur affiché et tous les autres, avec les ports de leur config. */
async function scanRequest(
  ctx: IpcContext,
  serverId: string,
  shownRules: FirewallNamedRule[],
): Promise<ScanRequest> {
  const servers = ctx.servers.list().map((server) => ({
    id: server.id,
    name: server.name,
    gameType: server.gameType,
    path: server.path,
    ports: readServerPorts(ctx, server) ?? [],
  }));
  const server = servers.find(({ id }) => id === serverId);
  if (!server) throw new AppError("SERVER_NOT_FOUND", { id: serverId });
  const customRules = await ctx.firewall.getCustomRules();
  return { server, servers, shownRules, customRules };
}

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

  // Règles faites à la main, par un autre outil ou par l'invite de Windows
  ipcMain.handle(
    "firewall:scanExistingRules",
    async (_, serverId: string, shownRules: FirewallNamedRule[]) =>
      scanExistingRules(await scanRequest(ctx, serverId, shownRules)),
  );
  ipcMain.handle(
    "firewall:replaceExistingRules",
    async (
      _,
      serverId: string,
      shownRules: FirewallNamedRule[],
      ids: string[],
      rulesToCreate: FirewallNamedRule[],
    ) =>
      replaceExistingRules(
        await scanRequest(ctx, serverId, shownRules),
        ids,
        rulesToCreate,
        await ctx.firewall.isAdmin(),
      ),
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
