import { join } from "path";
import type {
  ExtraSaveFolderKey,
  GameType,
  ServerConfig,
} from "../../shared/types";
import { valheimServerConfig } from "./valheim/serverConfig";
import { astroneerServerConfig } from "./astroneer/serverConfig";
import { dragonwildsServerConfig } from "./dragonwilds/serverConfig";
import { enshroudedServerConfig } from "./enshrouded/serverConfig";
import { arkServerConfig } from "./ark/serverConfig";
import {
  PROFILE_DIR,
  armaReforgerServerConfig,
} from "./armareforger/serverConfig";

/**
 * Dossier de données d'une partie hors du dossier des mondes (le plus souvent
 * écrit par un mod), sauvegardé et restauré avec lui, emporté par « Changer de
 * PC ». Sans lui, restaurer un monde le désaccordait de ces données.
 */
export interface ExtraSaveFolder {
  /**
   * Nom dans le ZIP (`nexum-extra/<key>/` d'une sauvegarde, `world-extra/<key>/`
   * d'un export) : ne jamais le changer, les anciennes sauvegardes le portent.
   * À la restauration, la cible est recalculée ici, jamais lue dans le ZIP.
   */
  key: ExtraSaveFolderKey;
  path: string;
  /**
   * Écrit par le jeu en même temps que le monde : surveillé avec lui pendant
   * une sauvegarde serveur lancé. Faux pour un dossier écrit sans arrêt
   * (mods d'ARK) : le ZIP serait refait à chaque fois.
   */
  savedWithWorld: boolean;
  /**
   * « Changer de PC » : fichiers à emporter, chemin relatif avec « / »
   * (défaut : tout). Vaut aussi à l'import : un ZIP n'écrit rien d'autre.
   */
  exportAccepts?: (relativePath: string, isDirectory: boolean) => boolean;
}

interface GameSaves {
  /** Dossier des mondes. */
  world: (serverPath: string, config: ServerConfig) => string;
  /**
   * ⚠️ Obligatoire, même vide : chaque jeu doit dire où il écrit hors du
   * dossier des mondes (procédure dans `src/main/games/CLAUDE.md`).
   */
  extraFolders: (serverPath: string, config: ServerConfig) => ExtraSaveFolder[];
}

const GAME_SAVES: Record<GameType, GameSaves> = {
  palworld: {
    world: (serverPath) => join(serverPath, "Pal", "Saved", "SaveGames"),
    extraFolders: () => [],
  },
  valheim: {
    world: (_serverPath, config) =>
      valheimServerConfig.getSavePath(config.valheimConfig),
    // Carte partagée de ValheimPlus (`<monde>_mapSync.dat`), dans le dossier
    // du serveur alors que les mondes sont dans le savedir.
    extraFolders: (serverPath, config) => {
      const mapSync = `${config.valheimConfig.world}_mapsync.dat`.toLowerCase();
      return [
        {
          key: "valheimPlusData",
          path: join(serverPath, "BepInEx", "vplus-data"),
          savedWithWorld: false,
          // Un savedir commun : seul le monde du serveur part (`worldFilter`)
          exportAccepts: (relativePath, isDirectory) =>
            !isDirectory && relativePath.toLowerCase() === mapSync,
        },
      ];
    },
  },
  astroneer: {
    world: (serverPath) => astroneerServerConfig.getSavePath(serverPath),
    extraFolders: () => [],
  },
  dragonwilds: {
    world: (serverPath) => dragonwildsServerConfig.getSavePath(serverPath),
    extraFolders: () => [],
  },
  enshrouded: {
    world: (serverPath) => enshroudedServerConfig.getSavePath(serverPath),
    extraFolders: () => [],
  },
  ark: {
    world: (serverPath, config) =>
      arkServerConfig.getSavePath(serverPath, config.arkConfig),
    // Données des mods (`.sav` : panneau d'admin, structures, pets…),
    // réécrites sans arrêt par certains, jusqu'à 70 Mo.
    extraFolders: (serverPath) => [
      {
        key: "arkModSaves",
        path: join(serverPath, "ShooterGame", "Saved", "SaveGames"),
        savedWithWorld: false,
      },
    ],
  },
  armareforger: {
    world: (serverPath) => armaReforgerServerConfig.getSavePath(serverPath),
    // Base de l'Enfusion Persistence Framework (Freedom Fighters…) :
    // personnages, villes, véhicules. Écrite avec la partie.
    extraFolders: (serverPath) => [
      {
        key: "enfusionDatabase",
        path: join(serverPath, PROFILE_DIR, "profile", ".db"),
        savedWithWorld: true,
      },
    ],
  },
};

/** Dossier des mondes d'un serveur (sauvegardes, export, import). */
export function getGameSavePath(
  gameType: GameType,
  serverPath: string,
  config: ServerConfig,
): string {
  return GAME_SAVES[gameType].world(serverPath, config);
}

/** Dossiers de données hors du monde, sauvegardés avec lui. */
export function getGameExtraSaveFolders(
  gameType: GameType,
  serverPath: string,
  config: ServerConfig,
): ExtraSaveFolder[] {
  return GAME_SAVES[gameType].extraFolders(serverPath, config);
}
