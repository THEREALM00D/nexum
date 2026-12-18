// Bloc `rcon` de config.json : liste des joueurs (voir
// main/games/armareforger/rcon.ts).
export const armaReforgerRconService = {
  isEnabled: (serverId: string): Promise<boolean> =>
    window.api.armareforgerrcon.isEnabled(serverId),
  enable: (serverId: string): Promise<{ success: boolean; error?: string }> =>
    window.api.armareforgerrcon.enable(serverId),
};
