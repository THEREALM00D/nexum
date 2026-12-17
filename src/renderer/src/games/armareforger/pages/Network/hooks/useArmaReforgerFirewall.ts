import { useNamedRulesFirewall } from "../../../../../components/firewall/useNamedRulesFirewall";

// Ports UDP ouverts par le serveur (vérifié avec Get-NetUDPEndpoint) : jeu
// et requêtes A2S. Le port dans le nom : plusieurs serveurs sur ce PC
// (2001, 2002…) ont chacun leurs règles — la présence d'une règle n'est
// vérifiée que par son nom.
export function useArmaReforgerFirewall(
  gamePort: number,
  queryPort: number,
  ready: boolean,
) {
  return useNamedRulesFirewall(
    [
      {
        name: `Arma Reforger Server - Game (${gamePort})`,
        port: gamePort,
        protocol: "UDP",
      },
      {
        name: `Arma Reforger Server - Query (${queryPort})`,
        port: queryPort,
        protocol: "UDP",
      },
    ],
    ready,
  );
}
