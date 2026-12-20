import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { FirewallNamedRule } from "@shared/types";
import { configService } from "../../../services/configService";
import { useNotification } from "../../../../../context/NotificationContext";
import { useNamedRulesFirewall } from "../../../../../components/firewall/useNamedRulesFirewall";
import { errorMessage } from "../../../../../utils/appErrorMessage";

interface PalworldPorts {
  game: number;
  rcon: number;
  restApi: number;
}

const DEFAULT_PORTS: PalworldPorts = { game: 8211, rcon: 25575, restApi: 8212 };

// Port de jeu en UDP et TCP, RCON et API REST en TCP. Le port dans le nom :
// plusieurs serveurs Palworld sur ce PC ont chacun leurs règles. `legacyName` :
// nom des règles créées avant, reconnues seulement à ce port.
function palworldRules(ports: PalworldPorts): FirewallNamedRule[] {
  return [
    {
      name: `Palworld Server - Game UDP (${ports.game})`,
      legacyName: "Palworld Server - Game UDP",
      port: ports.game,
      protocol: "UDP",
    },
    {
      name: `Palworld Server - Game TCP (${ports.game})`,
      legacyName: "Palworld Server - Game TCP",
      port: ports.game,
      protocol: "TCP",
    },
    {
      name: `Palworld Server - RCON (${ports.rcon})`,
      legacyName: "Palworld Server - RCON",
      port: ports.rcon,
      protocol: "TCP",
      adminOnly: true,
    },
    {
      name: `Palworld Server - REST API (${ports.restApi})`,
      legacyName: "Palworld Server - REST API",
      port: ports.restApi,
      protocol: "TCP",
      adminOnly: true,
    },
  ];
}

/** Ports lus dans `PalWorldSettings.ini` du serveur actif, puis ses règles. */
export function usePalworldFirewall(serverPath: string) {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const [ports, setPorts] = useState<PalworldPorts>(DEFAULT_PORTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!serverPath) {
      setReady(true);
      return;
    }
    let cancelled = false;
    configService
      .readPalConfig()
      .then((config) => {
        if (cancelled) return;
        setPorts({
          game: Number(config.PublicPort ?? DEFAULT_PORTS.game),
          rcon: Number(config.RCONPort ?? DEFAULT_PORTS.rcon),
          restApi: Number(config.RESTAPIPort ?? DEFAULT_PORTS.restApi),
        });
      })
      .catch((error) => notify(errorMessage(t, error), "error"))
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [serverPath, notify, t]);

  return useNamedRulesFirewall(palworldRules(ports), ready);
}
