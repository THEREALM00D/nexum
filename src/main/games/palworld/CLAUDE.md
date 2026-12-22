# Palworld

## REST API (`PalworldApiClient.ts`)

> Ces API ne sont pas conçues pour être exposées sur Internet : le client force `hostname: '127.0.0.1'`, **ne pas changer ça**.

- Port `RESTAPIPort` (défaut 8212), auth HTTP Basic `admin:{AdminPassword}` (depuis `PalWorldSettings.ini`), timeout 8 s.
- ⚠️ Un POST **sans `Content-Length`** répond 411 : le client en envoie toujours un.

| Endpoint           | Méthode | Rôle                                |
| ------------------ | ------- | ----------------------------------- |
| `/v1/api/info`     | GET     | `PalServerInfo`                     |
| `/v1/api/players`  | GET     | `{ players: PalPlayer[] }`          |
| `/v1/api/metrics`  | GET     | `PalMetrics`                        |
| `/v1/api/settings` | GET     | `Record<string, unknown>`           |
| `/v1/api/announce` | POST    | `{ message }`                       |
| `/v1/api/save`     | POST    | sauvegarde (synchrone, ~70 ms)      |
| `/v1/api/shutdown` | POST    | `{ waittime, message? }` (gracieux) |
| `/v1/api/stop`     | POST    | arrêt immédiat                      |
| `/v1/api/kick`     | POST    | `{ userid, message? }`              |
| `/v1/api/ban`      | POST    | `{ userid, message? }`              |
| `/v1/api/unban`    | POST    | `{ userid }`                        |

Sans API REST activée : arrêt et redémarrage planifié en `taskkill` sans sauvegarde, sauvegarde non forcée avant un backup, pas de suivi des joueurs.

## Config INI (`PalConfigParser.ts`)

- `{serverPath}/Pal/Saved/Config/WindowsServer/PalWorldSettings.ini`, section `[/Script/Pal.PalGameWorldSettings]`, format `OptionSettings=(key1=val1,key2=val2,...)` sur une ligne.
- 170+ paramètres avec valeurs par défaut dans le parser. Types : string (quoté), int, float (6 décimales), bool, enum (non quoté), array `(val1,val2)`.
- UI : `games/palworld/pages/Config/fields.ts` (clés + types), `presets.ts` (difficulté), labels dans `Config/__i18n__`. Les `value` des `<Select>` (`Casual`, `ItemAndEquipment`…) restent les valeurs INI brutes, seuls les labels sont traduits.

## Lancement (`serverConfig.ts`)

`launchArgs: { launchArguments }` (`LaunchArgsConfig`), arguments connus dans `KNOWN_LAUNCH_ARGS` (`src/shared/launchArguments.ts`) : `-publiclobby` (lobby EOS, crossplay Xbox), drapeaux de performance (⚠️ la doc officielle dit que depuis la v1.0 ne pas les mettre peut améliorer les performances), `-NumberOfWorkerThreadsServer=` (à utiliser avec eux, pas de défaut documenté), `-enable-gamedata-api` (ajoute `GET /game-data` à l'API REST). Tous lus sur [la page Arguments](https://docs.palworldgame.com/settings-and-operation/arguments/), pas encore vérifiés sur un vrai serveur. Exclus volontairement : `-port`, `-players`, `-publicip`, `-publicport` (dans l'INI) et `-logformat` (`json` casserait la lecture des logs). Seul jeu avec la section « Arguments de lancement » de la page Installation.

Sauvegardes : `{serverPath}/Pal/Saved/SaveGames/`.

**Données écrites** (inventaire `written-files.mjs`, vrai serveur sans mod) : monde `Pal/Saved/SaveGames/0/<GUID>/` ; config emportée `PalWorldSettings.ini` et `GameUserSettings.ini` ; non emportés : le reste de `Pal/Saved/Config/WindowsServer/` et `Mods/PalModSettings.ini` (créé par le serveur, mods désactivés : Nexum ne gère pas les mods de Palworld) ; ignorés : `Pal/Binaries/Win64/logs` (journaux de Steam), `Pal/Saved/Config/CrashReportClient`. Aucun dossier supplémentaire. ⚠️ Non vérifié avec des mods qui gardent des données.

⚠️ Le monde chargé est choisi par `DedicatedServerName` (GUID du dossier `SaveGames/0/<GUID>`) dans `Pal/Saved/Config/WindowsServer/GameUserSettings.ini` : sans ce fichier, le serveur crée un monde neuf. D'où sa présence dans `GAME_TRANSFERS` (`src/main/games/transferFiles.ts`). Pas encore vérifié sur un vrai serveur.
