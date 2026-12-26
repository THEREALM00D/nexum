import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { enUS as dateFnsEnglish, fr as dateFnsFrench } from "date-fns/locale";
import { formatNumber } from "../../../utils/format";

/** Heures et Go du graphe. `withDay` : ajoute le jour aux heures. */
export function useRamFormat(withDay: boolean) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "fr";
  return useMemo(() => {
    const locale = language === "en" ? dateFnsEnglish : dateFnsFrench;
    return {
      withDay,
      time: (at: number) =>
        format(at, withDay ? "EEE HH:mm" : "HH:mm", { locale }),
      // 2 décimales sous 1 Go, comme la carte « RAM du serveur »
      ram: (ramGb: number) =>
        `${formatNumber(ramGb, language, ramGb < 1 ? 2 : 1)} ${t("common.units.gb")}`,
      wholeGb: (ramGb: number) =>
        `${formatNumber(ramGb, language, 1, 0)} ${t("common.units.gb")}`,
    };
  }, [language, t, withDay]);
}

export type RamFormat = ReturnType<typeof useRamFormat>;
