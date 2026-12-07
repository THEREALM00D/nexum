import { useNamedRulesFirewall } from "../../../../../components/firewall/useNamedRulesFirewall";

// Port de jeu + port de requête Steam (port + 1). Le port dans le nom :
// plusieurs serveurs Valheim sur ce PC ont chacun leurs règles. `legacyName` :
// nom des règles créées avant, reconnues seulement à ce port.
export function useValheimFirewall(gamePort: number, ready: boolean) {
  const queryPort = gamePort + 1;
  return useNamedRulesFirewall(
    [
      {
        name: `Valheim Server - Game (${gamePort})`,
        legacyName: "Valheim Server - Game",
        port: gamePort,
        protocol: "UDP",
      },
      {
        name: `Valheim Server - Query (${queryPort})`,
        legacyName: "Valheim Server - Query",
        port: queryPort,
        protocol: "UDP",
      },
    ],
    ready,
  );
}
