# Astroneer

> **Sans RCON** (choix produit) : Astroneer expose un RCON (TCP, `ConsolePort`, défaut 1234) mais Nexum ne l'implémente pas. Arrêt toujours en `taskkill`. `ConsolePort`/`ConsolePassword` sont éditables (page Config) mais **sans usage** et **sans règle de pare-feu** : ne jamais exposer ce port publiquement (avertissement officiel).

- **2 fichiers INI standards**, fusionnés en un objet `AstroneerSettings` (`AstroConfigParser.ts`, `read`/`write` avec `.backup`, écriture via `patchIniSection`) :
  - `{serverPath}/Astro/Saved/Config/WindowsServer/Engine.ini` → `[URL]`, `Port` (défaut 8777)
  - `{serverPath}/Astro/Saved/Config/WindowsServer/AstroServerSettings.ini` → `[/Script/Astro.AstroServerSettings]`, ~17 clés (`ServerName`, `MaxPlayerCount`, `OwnerName`, `ConsolePort`…)
- ⚠️ Astroneer ne garde pas les changements faits serveur lancé : `ConfigPage` avec `lockWhileRunning`.
- UI data-driven : `games/astroneer/pages/Config/fields.ts` + `components/config/ConfigPage` (pas de presets). IPC `astroconfig:read` / `astroconfig:write`.
- Lancement : `astroneerConfig: { launchArguments }` (`AstroneerLaunchConfig`) (quasi aucun argument CLI, tout est dans les INI). Champ `launchArguments` (JSON) ajouté par `astroconfig:read` / `write` à la vue de la page Config.
- Sauvegardes : `{serverPath}/Astro/Saved/SaveGames/`. Pas de page Mods ni Joueurs.
- **Données écrites** (inventaire `written-files.mjs`, vrai serveur sans mod) : monde `Astro/Saved/SaveGames/*.savegame` ; config emportée `AstroServerSettings.ini` et `Engine.ini`, pas le reste de `Astro/Saved/Config/WindowsServer/` (non géré par Nexum) ; ignorés : `Astro/Saved/EXITREQUEST` (fichier de contrôle du serveur), `Astro/Saved/Config/CrashReportClient`. Aucun dossier supplémentaire.
