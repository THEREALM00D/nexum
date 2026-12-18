import { ipcMain } from "electron/main";
import type { IpcContext } from "../../../ipc/context";
import type {
  ArmaReforgerConfigView,
  ArmaReforgerModScenarioOption,
} from "../../../../shared/types";
import { readModEntries } from "../mods/modEntries";
import { launchArgumentsToJson } from "../../../../shared/launchArgumentsConvert";
import { launchArgumentsField } from "../../launchArgumentsField";
import { readSettings, writeSettings } from "../configJson";
import {
  settingsFromView,
  settingsToView,
  validationError,
} from "../validation";
import { appError } from "../../../utils/appError";

type Result = { success: boolean; error?: string };

/**
 * Le serveur ne réécrit pas config.json (vérifié) : un enregistrement fait
 * serveur lancé est gardé et pris en compte au prochain démarrage.
 */
export function registerArmaReforgerHandlers(ctx: IpcContext): void {
  // Vue de la page Config : clés gérées du JSON + arguments de Nexum.
  ipcMain.handle("armareforgerconfig:read", (): ArmaReforgerConfigView => ({
    ...settingsToView(readSettings(ctx.getActiveServerPath())),
    // Carte des arguments : un seul champ de la page, en JSON.
    launchArguments: launchArgumentsToJson(
      ctx.getArmaReforgerConfig().launchArguments,
    ),
  }));

  // Scénarios des mods actifs (liste Scénario), gardés par la page Mods :
  // aucun appel réseau à l'ouverture de la page Config.
  ipcMain.handle(
    "armareforgerconfig:modScenarios",
    (): ArmaReforgerModScenarioOption[] => {
      const serverPath = ctx.getActiveServerPath();
      if (!serverPath) return [];
      const { modScenarios } = ctx.getArmaReforgerConfig();
      return readModEntries(serverPath).mods.flatMap(({ entry }) =>
        (modScenarios[entry.modId] ?? []).map((scenario) => ({
          ...scenario,
          modName: entry.name || entry.modId,
        })),
      );
    },
  );

  ipcMain.handle(
    "armareforgerconfig:write",
    (_, view: ArmaReforgerConfigView): Result => {
      const serverPath = ctx.getActiveServerPath();
      if (!serverPath) {
        return { success: false, error: appError("NO_SERVER_PATH") };
      }
      const settings = settingsFromView(view);
      const error = validationError(settings);
      if (error) return { success: false, error };
      try {
        // Lu avant d'écrire le fichier : un JSON illisible n'écrit rien.
        const launchArguments = launchArgumentsField(
          "armareforger",
          view.launchArguments,
        );
        writeSettings(serverPath, settings);
        if (launchArguments) {
          ctx.updateArmaReforgerConfig(undefined, { launchArguments });
        }
        return { success: true };
      } catch (writeError) {
        return { success: false, error: (writeError as Error).message };
      }
    },
  );
}
