import { createContext, useContext, type ReactNode } from "react";
import { useArkSettings } from "./hooks/useArkSettings";

type ArkSettingsDraft = ReturnType<typeof useArkSettings>;

const ArkSettingsContext = createContext<ArkSettingsDraft | null>(null);

/**
 * Un seul brouillon des réglages de jeu pour toute la page : Essentiels et
 * Réglages de jeu modifient les mêmes valeurs (un seul compteur, un seul
 * Enregistrer). Deux `useArkSettings` feraient deux brouillons qui se
 * contrediraient. Placé sous `ConfigSavedContext` : le brouillon relit ses
 * fichiers après l'enregistrement d'un autre onglet.
 */
export function ArkSettingsProvider({ children }: { children: ReactNode }) {
  const settings = useArkSettings();
  return (
    <ArkSettingsContext.Provider value={settings}>
      {children}
    </ArkSettingsContext.Provider>
  );
}

export function useArkSettingsDraft(): ArkSettingsDraft {
  const settings = useContext(ArkSettingsContext);
  if (!settings) throw new Error("ArkSettingsProvider manquant");
  return settings;
}
