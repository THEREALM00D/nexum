import InstalledAppSwitch from "./InstalledAppSwitch";

// Hors du composant : références stables pour l'effet de chargement.
const load = () => window.api.app.getLaunchAtLogin();
const save = (enabled: boolean) => window.api.app.setLaunchAtLogin(enabled);

/**
 * « Lancer Nexum au démarrage de Windows ». Combiné à la case « Démarrer
 * automatiquement » de chaque serveur, un redémarrage du PC relance tout sans
 * intervention. Non supporté en dev (on enregistrerait electron.exe au
 * démarrage) ni en build QA (exe portable temporaire).
 */
export default function LaunchAtLoginSwitch() {
  return (
    <InstalledAppSwitch
      i18nPrefix="settings.startup.launchAtLogin"
      load={load}
      save={save}
      fallbackChecked={false}
    />
  );
}
