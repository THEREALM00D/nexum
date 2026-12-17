import type { ArmaReforgerConfigView } from "@shared/types";

// config.json (clés gérées, à plat) + arguments de Nexum, voir
// main/games/armareforger/handlers/config.ts.
export const armaReforgerConfigService = {
  readConfig: (): Promise<ArmaReforgerConfigView> =>
    window.api.armareforgerconfig.read(),
  writeConfig: (
    view: ArmaReforgerConfigView,
  ): Promise<{ success: boolean; error?: string }> =>
    window.api.armareforgerconfig.write(view),
};
