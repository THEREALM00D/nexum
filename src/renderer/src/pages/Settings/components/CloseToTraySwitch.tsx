import InstalledAppSwitch from "./InstalledAppSwitch";

// Hors du composant : références stables pour l'effet de chargement.
const load = () => window.api.app.getCloseToTray();
const save = (enabled: boolean) => window.api.app.setCloseToTray(enabled);

/**
 * « Garder Nexum dans la zone de notification à la fermeture ». Actif par
 * défaut : sauvegardes auto, redémarrages planifiés et logs de session ont
 * besoin que Nexum tourne. Désactivé, fermer la fenêtre quitte Nexum. Non
 * supporté en dev et en build QA, où fermer quitte toujours.
 */
export default function CloseToTraySwitch() {
  return (
    <InstalledAppSwitch
      i18nPrefix="settings.startup.closeToTray"
      load={load}
      save={save}
      fallbackChecked
    />
  );
}
