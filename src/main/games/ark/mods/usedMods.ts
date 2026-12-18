import type { IpcContext } from "../../../ipc/context";
import { serversSharingFolder } from "../../../servers/sharedFolder";
import { allCustomTokens, splitArgsMods } from "./argsMods";
import { isModId } from "./modIds";

/**
 * ID qu'un de ces serveurs charge ou peut charger : sa liste (désactivés
 * compris), ses `-mods=` / `-passivemods=` perso et l'option
 * `TotalConversionMod`. Jamais proposés au nettoyage.
 */
export function usedModIds(ctx: IpcContext, serverId: string): Set<number> {
  const used = new Set<number>();
  for (const id of serversSharingFolder(ctx, serverId)) {
    const { mods, launchArguments, launchOptions } = ctx.getArkConfig(id);
    for (const mod of mods) used.add(mod.id);
    // Lignes désactivées comprises, comme les mods désactivés de la liste.
    const args = splitArgsMods(allCustomTokens(launchArguments));
    for (const modId of [...args.ids, ...args.passiveIds]) used.add(modId);
    const totalConversion = Number(launchOptions.TotalConversionMod);
    if (isModId(totalConversion)) used.add(totalConversion);
  }
  return used;
}
