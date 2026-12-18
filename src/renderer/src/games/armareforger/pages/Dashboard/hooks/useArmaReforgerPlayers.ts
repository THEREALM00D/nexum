import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { PlayersStat } from "../../../../../components/server/ServerStats";
import { useOnlinePlayers } from "../../../../../components/players/useOnlinePlayers";
import { armaReforgerConfigService } from "../../../services/configService";
import { armaReforgerRconService } from "../../../services/rconService";

/**
 * Joueurs en ligne d'après l'historique des joueurs (`#players` en RCON), et
 * joueurs max de la config. Sans RCON, nombre inconnu avec une explication.
 */
export function useArmaReforgerPlayers(
  serverId: string | null,
  running: boolean,
): PlayersStat {
  const { t } = useTranslation();
  const [max, setMax] = useState<number | undefined>(undefined);
  const [rconEnabled, setRconEnabled] = useState(true);
  const count = useOnlinePlayers(running && rconEnabled);

  useEffect(() => {
    if (!serverId) return;
    armaReforgerConfigService
      .readConfig()
      .then((config) => setMax(Number(config.maxPlayers) || undefined))
      .catch(() => {});
    armaReforgerRconService
      .isEnabled(serverId)
      .then(setRconEnabled)
      .catch(() => {});
  }, [serverId, running]);

  return {
    count,
    max,
    tooltip:
      running && !rconEnabled
        ? t("armaReforgerDashboard.playersNeedRcon")
        : undefined,
  };
}
