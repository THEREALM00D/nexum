import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { PlayersStat } from "../../../../../components/server/ServerStats";
import { useOnlinePlayers } from "../../../../../components/players/useOnlinePlayers";
import { arkConfigService } from "../../../services/configService";

/**
 * Joueurs en ligne d'après l'historique des joueurs (source RCON), et
 * joueurs max de la config. Sans RCON, nombre inconnu avec une explication.
 */
export function useArkPlayers(running: boolean): PlayersStat {
  const { t } = useTranslation();
  const [max, setMax] = useState<number | undefined>(undefined);
  const [rconEnabled, setRconEnabled] = useState(true);
  const count = useOnlinePlayers(running && rconEnabled);

  useEffect(() => {
    arkConfigService
      .readConfig()
      .then((config) => {
        setMax(Number(config.maxPlayers) || undefined);
        setRconEnabled(config.RCONEnabled === true);
      })
      .catch(() => {});
  }, [running]);

  return {
    count,
    max,
    tooltip:
      running && !rconEnabled ? t("arkDashboard.playersNeedRcon") : undefined,
  };
}
