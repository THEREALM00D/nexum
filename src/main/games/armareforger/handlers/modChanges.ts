import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import { appError } from "../../../utils/appError";
import { fetchWorkshopMod } from "../mods/workshopPage";
import {
  disabledEntries,
  readModEntries,
  toRaw,
  writeModEntries,
  type StoredMod,
} from "../mods/modEntries";

type Result = { success: boolean; error?: string };

const failed = (error: string): Result => ({ success: false, error });
// Une version publiée : chiffres séparés par des points (« 0.6.10 »).
const VERSION = /^\d+(\.\d+)*$/;

/** Mods désactivés sous leur forme de config.json (clés inconnues gardées),
 * sans celui-ci. */
const otherDisabledMods = (ctx: IpcContext, serverId: string, modId: string) =>
  disabledEntries(ctx.getArmaReforgerConfig(serverId).disabledMods)
    .filter((mod) => mod.entry.modId !== modId)
    .map((mod) => mod.raw);

/** Retire un mod de config.json ; renvoie l'entrée retirée et les désactivés sans lui. */
function withoutMod(ctx: IpcContext, serverId: string, modId: string) {
  const serverPath = ctx.getServerPath(serverId);
  const { mods, unreadable } = readModEntries(serverPath);
  const kept = mods.filter((mod) => mod.entry.modId !== modId);
  if (kept.length !== mods.length) {
    writeModEntries(
      serverPath,
      kept.map((mod) => mod.raw),
      unreadable,
    );
  }
  return {
    removed: mods.find((mod) => mod.entry.modId === modId),
    disabledMods: otherDisabledMods(ctx, serverId, modId),
  };
}

/** Objet du mod avec la version épinglée, ou sans (null = la dernière). */
const pinned = ({ entry, raw }: StoredMod, version: string | null) =>
  toRaw({ ...entry, version: version ?? undefined }, raw);

/** Vérifie la forme de la version, puis son existence si le Workshop répond. */
async function versionError(
  modId: string,
  version: string,
): Promise<string | null> {
  const invalid = appError("ARMA_REFORGER_MOD_VERSION_INVALID", { version });
  if (!VERSION.test(version)) return invalid;
  try {
    const workshop = await fetchWorkshopMod(modId);
    if (workshop && !workshop.versions.includes(version)) return invalid;
  } catch {
    // Workshop injoignable : la version a la bonne forme, on la garde.
  }
  return null;
}

// Retirer, activer / désactiver, épingler une version. Lu par le serveur au
// démarrage : pas de verrou serveur lancé. serverId toujours explicite.
export function registerArmaReforgerModChangesHandlers(ctx: IpcContext): void {
  ipcMain.handle(
    "armareforgermods:remove",
    (_, serverId: string, modId: string): Result => {
      if (!ctx.getServerPath(serverId))
        return failed(appError("NO_SERVER_PATH"));
      try {
        const { disabledMods } = withoutMod(ctx, serverId, modId);
        const { modScenarios } = ctx.getArmaReforgerConfig(serverId);
        ctx.updateArmaReforgerConfig(serverId, {
          disabledMods,
          modScenarios: Object.fromEntries(
            Object.entries(modScenarios).filter(([id]) => id !== modId),
          ),
        });
        return { success: true };
      } catch (error) {
        return failed((error as Error).message);
      }
    },
  );

  // Désactiver = retirer de config.json et garder l'entrée dans Nexum (le
  // serveur ignore un champ `enabled`, vérifié) ; réactiver = remettre à la
  // fin de config.json.
  ipcMain.handle(
    "armareforgermods:setEnabled",
    (_, serverId: string, modId: string, enabled: boolean): Result => {
      const serverPath = ctx.getServerPath(serverId);
      if (!serverPath) return failed(appError("NO_SERVER_PATH"));
      try {
        if (!enabled) {
          const { removed, disabledMods } = withoutMod(ctx, serverId, modId);
          if (removed) {
            ctx.updateArmaReforgerConfig(serverId, {
              disabledMods: [
                ...disabledMods,
                toRaw(removed.entry, removed.raw),
              ],
            });
          }
          return { success: true };
        }
        const disabled = disabledEntries(
          ctx.getArmaReforgerConfig(serverId).disabledMods,
        ).find((mod) => mod.entry.modId === modId);
        if (!disabled) return { success: true };
        const { mods, unreadable } = readModEntries(serverPath);
        if (!mods.some((mod) => mod.entry.modId === modId)) {
          writeModEntries(
            serverPath,
            [
              ...mods.map((mod) => mod.raw),
              toRaw(disabled.entry, disabled.raw),
            ],
            unreadable,
          );
        }
        ctx.updateArmaReforgerConfig(serverId, {
          disabledMods: otherDisabledMods(ctx, serverId, modId),
        });
        return { success: true };
      } catch (error) {
        return failed((error as Error).message);
      }
    },
  );

  // Version épinglée (null = la dernière). Vérifiée sur le Workshop : une
  // version qui n'existe pas empêche le serveur de démarrer (« Addon is not
  // supported on any platform! », vérifié).
  ipcMain.handle(
    "armareforgermods:setVersion",
    async (
      _,
      serverId: string,
      modId: string,
      version: string | null,
    ): Promise<Result> => {
      const serverPath = ctx.getServerPath(serverId);
      if (!serverPath) return failed(appError("NO_SERVER_PATH"));
      if (version !== null) {
        const error = await versionError(modId, version);
        if (error) return failed(error);
      }
      try {
        const { mods, unreadable } = readModEntries(serverPath);
        if (mods.some((mod) => mod.entry.modId === modId)) {
          writeModEntries(
            serverPath,
            mods.map((mod) =>
              mod.entry.modId === modId ? pinned(mod, version) : mod.raw,
            ),
            unreadable,
          );
        }
        const disabled = disabledEntries(
          ctx.getArmaReforgerConfig(serverId).disabledMods,
        );
        if (disabled.some((mod) => mod.entry.modId === modId)) {
          ctx.updateArmaReforgerConfig(serverId, {
            disabledMods: disabled.map((mod) =>
              mod.entry.modId === modId ? pinned(mod, version) : mod.raw,
            ),
          });
        }
        return { success: true };
      } catch (error) {
        return failed((error as Error).message);
      }
    },
  );
}
