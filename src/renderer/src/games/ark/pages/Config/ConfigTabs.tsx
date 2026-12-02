import { createContext, useContext, useEffect } from "react";
import { Tab, Tabs } from "@mui/material";
import { useTranslation } from "react-i18next";

export type ConfigTab = "essentials" | "settings" | "lists" | "raw";
// Essentiels en premier : la page s'ouvre sur les réglages les plus modifiés.
export const CONFIG_TABS: ConfigTab[] = [
  "essentials",
  "settings",
  "lists",
  "raw",
];

interface Props {
  tab: ConfigTab;
  onSelect: (tab: ConfigTab) => void;
}

/**
 * Onglets de la page Config ARK : une seule barre pour tous les onglets
 * (une 2e barre, masquée, se mesurait à 0 px et décalait à l'affichage).
 */
export function ArkConfigTabs({ tab, onSelect }: Props) {
  const { t } = useTranslation();
  return (
    <Tabs
      value={tab}
      onChange={(_, value) => onSelect(value as ConfigTab)}
      variant="scrollable"
      allowScrollButtonsMobile
    >
      {CONFIG_TABS.map((value) => (
        <Tab key={value} value={value} label={t(`arkConfigTabs.${value}`)} />
      ))}
    </Tabs>
  );
}

interface SavedState {
  /** Incrémenté à chaque enregistrement d'un onglet. */
  revision: number;
  saved: () => void;
  /** Saisie en cours dans Listes ou Fichiers bruts (brouillons à part). */
  otherDirty: boolean;
  reportDirty: (tab: ConfigTab, dirty: boolean) => void;
}

/**
 * Les onglets restent montés : après l'enregistrement de l'un, les autres
 * relisent leurs fichiers (s'ils n'ont pas de saisie en cours). Sinon
 * Fichiers bruts réécrivait le texte lu à sa 1re visite et annulait en
 * silence ce qu'un autre onglet venait d'enregistrer.
 */
export const ConfigSavedContext = createContext<SavedState>({
  revision: 0,
  saved: () => {},
  otherDirty: false,
  reportDirty: () => {},
});

export const useConfigSaved = () => useContext(ConfigSavedContext);

/** Signale la saisie en cours d'un onglet qui a son propre brouillon. */
export function useReportDirty(tab: ConfigTab, dirty: boolean): void {
  const { reportDirty } = useConfigSaved();
  useEffect(() => {
    reportDirty(tab, dirty);
    return () => reportDirty(tab, false);
  }, [tab, dirty, reportDirty]);
}
