import type { GameType, ServerConfig } from "../../shared/types";
import { readSettings as readEnshroudedSettings } from "./enshrouded/serverJson";
import { readDedicatedServerIni } from "./dragonwilds/dedicatedServerIni";
import { arkConfigDir } from "./ark/savedDir";
import { readGameUserSettings } from "./ark/gameUserSettingsIni";

// Nom sous lequel les joueurs cherchent le serveur dans le jeu (carte
// « Rejoindre ») : Dragonwilds, le monde dans « Mondes → Public » (sensible
// à la casse) ; Enshrouded, le serveur dans la liste « dédiés ».
const SEARCH_NAMES: Partial<
  Record<GameType, (serverPath: string, serverConfig: ServerConfig) => string>
> = {
  dragonwilds: (serverPath) =>
    readDedicatedServerIni(serverPath).DefaultWorldName,
  enshrouded: (serverPath) => {
    try {
      return readEnshroudedSettings(serverPath).name;
    } catch {
      return "";
    }
  },
  ark: (serverPath, serverConfig) =>
    readGameUserSettings(
      arkConfigDir(serverPath, serverConfig.arkConfig.savedDirSuffix),
    ).SessionName,
};

export function getGameSearchName(
  gameType: GameType,
  serverPath: string,
  serverConfig: ServerConfig,
): string | undefined {
  return SEARCH_NAMES[gameType]?.(serverPath, serverConfig) || undefined;
}
