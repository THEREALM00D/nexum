import { useNamedRulesFirewall } from "../../../../../components/firewall/useNamedRulesFirewall";

// Uniquement le port de jeu — le port console/RCON (ConsolePort) ne doit
// jamais être exposé publiquement (avertissement officiel Astroneer). Le port
// dans le nom : plusieurs serveurs Astroneer sur ce PC ont chacun leur règle.
// `legacyName` : nom de la règle créée avant, reconnue seulement à ce port.
export function useAstroneerFirewall(gamePort: number, ready: boolean) {
  return useNamedRulesFirewall(
    [
      {
        name: `Astroneer Server - Game (${gamePort})`,
        legacyName: "Astroneer Server - Game",
        port: gamePort,
        protocol: "UDP",
      },
    ],
    ready,
  );
}
