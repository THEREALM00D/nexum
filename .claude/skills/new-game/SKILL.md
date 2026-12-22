---
name: new-game
description: Procédure complète pour ajouter le support d'un nouveau jeu à Nexum — test d'un vrai serveur dédié d'abord, puis types, main, store, preload, renderer, pare-feu, docs. Utiliser quand l'utilisateur veut ajouter, supporter ou intégrer un nouveau jeu (serveur dédié) dans Nexum, ou qu'une issue le demande.
argument-hint: <nom du jeu>
---

# Ajouter un jeu à Nexum : $ARGUMENTS

Suit les règles de `.claude/CLAUDE.md` (issue, branche, PR, doc). Si ce travail vient de `/nexum`, ce skill détaille ses étapes de plan et de développement. **Valheim est le modèle** (le plus testé) : ne reprendre un autre jeu que pour ce que Valheim n'a pas (config INI : Astroneer / Dragonwilds ; config JSON et page Config façon Valheim : Enshrouded ; API REST : Palworld). Lire `src/main/games/CLAUDE.md` et le `CLAUDE.md` du jeu modèle avant de commencer.

## 1. Tester un vrai serveur d'abord (avant tout code)

Les guides officiels se trompent souvent (Dragonwilds : 5 erreurs). Installer le serveur avec SteamCMD dans un **dossier de test** (appId Steam du serveur dédié, `anonymous` si possible), le lancer **depuis une console séparée** (`Start-Process`), puis relever :

- [ ] Nom réel de l'exe à la racine, et du processus enfant s'il y a un lanceur (préfixe du **serveur**, différent de celui du client du jeu)
- [ ] Ce qui sort sur stdout (complet ou non → fichier de log à suivre ?), ce qui sort sur stderr et qui n'est pas une erreur
- [ ] Arrêt propre : **CTRL+Pause d'abord** (un CTRL+C peut être ignoré par un serveur lancé par Nexum), puis CTRL+C, `taskkill` sans `/F` ; code de sortie ; monde sauvegardé ou non. Tester depuis une console séparée : un script qui partage la console du serveur reçoit le signal aussi.
- [ ] Ports réellement ouverts : `Get-NetUDPEndpoint -OwningProcess <pid>` / `Get-NetTCPConnection` (fixes ou éphémères, lesquels rediriger)
- [ ] Fichier de config : chemin, format, encodage, fins de ligne, **qui le réécrit et quand** (démarrage, arrêt, en cours d'exécution)
- [ ] Sauvegardes : dossier, fréquence de l'autosauvegarde, sauvegarde à chaud sur commande (API, RCON, console) ?
- [ ] **Inventaire des données** : où le jeu **et ses mods** écrivent, dans le dossier du serveur et hors de lui (voir ci-dessous)
- [ ] Secrets écrits dans les logs (mots de passe, IP publique, identifiants) → masquage à l'export
- [ ] RAM au repos, place disque, joueurs max, comment on rejoint (nom cherché dans le jeu, IP:port)
- [ ] Un serveur lancé par Nexum meurt-il avec lui (processus unique) ?

### Inventaire des données (obligatoire)

Ce que le serveur écrit vraiment, mods compris, et pas seulement ce que disent la doc officielle ou le code : c'est ce qui décide du contenu des sauvegardes et de « Changer de PC » (règle : `src/main/games/CLAUDE.md`).

1. Partir d'une **install neuve** (un fichier créé une seule fois au premier démarrage, liste d'admins ou INI, n'apparaîtrait pas ensuite). Noter l'heure, démarrer le serveur, attendre une sauvegarde auto (ou la forcer), l'arrêter proprement.
2. Lister ce qui a été écrit dans le dossier du serveur **et** dans tout le profil Windows (le jeu peut y écrire sous le nom de son studio : `LocalLow/IronGate/Valheim`) :

   ```bash
   node .claude/scripts/written-files.mjs "<dossier du serveur>" "%LOCALAPPDATA%" "%APPDATA%" "%USERPROFILE%/AppData/LocalLow" "%USERPROFILE%/Documents" "%USERPROFILE%/Saved Games" --since 21:30 --depth 2
   ```

   `--since` : l'heure notée (`21:30`, ou `2026-12-22T21:30`, ou une durée `45m`). Augmenter `--depth` sur un dossier pour le détailler. Lire aussi les listes « Liens et jonctions non suivis » et « Illisibles » de la sortie : un dossier du jeu peut s'y trouver. Un fichier supprimé n'y apparaît pas : comparer aussi la liste des fichiers avant / après si le jeu fait tourner ses sauvegardes.

3. Recommencer **avec des mods qui gardent des données** (persistance, économie, carte partagée…), si le jeu a des mods : jouer un peu (construire, déplacer un véhicule) avant l'arrêt.
4. Classer **chaque** dossier listé : monde (`getSavePath`), dossier supplémentaire de la partie (`extraFolders` de `GAME_SAVES`, `savedWithWorld` s'il est écrit à la même seconde que le monde), config emportée (fichiers nommés dans `GAME_TRANSFERS`), mods, ou ignoré **avec la raison** (journaux, cache reconstruit, fichiers retéléchargés). Un doute → l'écrire avec ⚠️, le vérifier par une restauration, sinon ouvrir une issue de suivi.

Le classement devient la ligne « Données écrites » du `CLAUDE.md` du jeu.

Noter les résultats : ils deviennent le `CLAUDE.md` du jeu. Si quelque chose ne peut pas être testé (pas de connexion d'un joueur…), le dire et ouvrir une issue de suivi.

## 2. Types partagés

`src/shared/types.ts` : le jeu dans `GameType`, sa config de lancement dans `ServerConfig` (+ types qui traversent l'IPC, codes `AppErrorCode`). Puis **`yarn typecheck`** : il liste tous les `Record<GameType, …>` à compléter (`GAME_SERVER_CONFIGS` et les dispatchs de `src/main/games/registry.ts`, `GAME_SAVES` (`saveData.ts` : monde **et** `extraFolders` de l'inventaire, `[]` seulement si l'inventaire n'a rien trouvé), `SAVE_REQUESTS`, `GAME_TRANSFERS` (fichiers de config qui suivent « déplacer un serveur »), `STEAM_APP_IDS`, `PROCESS_NAME_PREFIXES`, `DEFAULT_INSTALL_PATHS`…).

## 3. Main

- `src/main/games/<jeu>/serverConfig.ts` : `exeName`, `buildArgs`, `getSavePath`, `getStopConfig` (`gracefulSignal: "ctrlBreak"` si le test l'a validé), `getPorts` (`forward: true` pour les ports à rediriger), `env?`, `getLogFilePath?`. `exeName` n'est qu'un lanceur (`…-Win64-Shipping.exe` derrière) → ajouter le vrai programme à `NETWORK_EXES` (`registry.ts`), sinon la page Réseau ne reconnaît pas les règles de pare-feu que Windows crée pour lui (le typecheck ne le dit pas).
- Parser de config (`.backup` avant écriture, encodage et fins de ligne gardés via `readIniText` / `writeIniText`, clés inconnues préservées), `handlers/` pour l'IPC du jeu.
- Préparation avant chaque démarrage (validations, fichiers à réécrire) → `PREPARE` dans `registry.ts`, pas dans `startServer`. Lignes techniques à masquer → `LOG_NOISE`. Nom à chercher dans le jeu → `SEARCH_NAMES`. Ligne « serveur prêt » **vérifiée sur un vrai serveur** → `READY_LINES` (+ `startupReadyHintKey` dans le manifest) : sans elle, pas de relance d'un démarrage bloqué.
- `src/main/servers/ServerConfigStore.ts` : valeurs par défaut + fusion dans `get` / `update` / `migrateLegacy`.
- `src/main/ipc/context.ts` + `ipc/handlers.ts` : accesseurs `get/update<Jeu>Config`, enregistrement des handlers.
- Secrets du log → `redactLog.ts`. Source de joueurs éventuelle → `getApiClientForServer`.

## 4. Preload

`src/preload/index.ts` + `index.d.ts` : namespace du jeu.

## 5. Renderer

- `src/renderer/src/games/<jeu>/` : manifest `GamePlugin` (`index.ts` : pages, `supportedPages`, i18n, `requirements` RAM/disque), pages, `__i18n__/{fr,en}.ts` par page. Ajouter à `GAMES` (`games/registry.ts`) et `servers.games.<jeu>` dans `pages/Servers/__i18n__`.
- Réutiliser : `ConfigPage` (ou `ConfigGroup` / `ConfigField` / `useConfigLoad` pour une page façon Valheim, avec `lockWhileRunning` si le jeu réécrit sa config), `BackupPage` (`autoNoteKey` obligatoire), `RestartSchedulePage`, `useNamedRulesFirewall` (port dans le nom des règles), `JoinServerCard`, `Logs`, `SimpleDashboard`. Ne rien importer depuis un autre jeu : extraire dans `components/`.
- **Clés i18n préfixées par le jeu** (`<jeu>Config`, `<jeu>Dashboard`…) : la fusion i18n est à un seul niveau, une clé de 1er niveau commune écrase l'autre.
- Rien à modifier dans `App.tsx`, la Sidebar, `i18n/index.ts`, l'assistant, le dialogue d'ajout de serveur, la page Installation, la détection d'un dossier existant : ils lisent la liste des jeux.

## 6. Vérifier

`yarn typecheck`, `yarn lint:check`, puis `/test-app` avec le serveur de test : installation, détection d'un dossier existant, config (écriture relue par le serveur), démarrage, logs, arrêt propre (monde sauvegardé), sauvegarde serveur lancé, pare-feu, carte Rejoindre, redémarrage planifié.

**Aller-retour complet des données**, avec les mods de l'inventaire :

- [ ] Sauvegarder, changer la partie (construire, déplacer, gagner un niveau), restaurer, puis comparer les dossiers de l'inventaire à leur état sauvegardé et redémarrer : le changement a disparu, en jeu comme dans les fichiers des mods.
- [ ] « Changer de PC » : exporter le serveur, l'importer dans un autre dossier de données isolé, démarrer : même monde, mêmes données des mods.

## 7. Docs et listes de jeux

- [ ] `docs/<jeu>.md` + `docs/<jeu>.fr.md` (mêmes contenus)
- [ ] Listes de jeux : `README.md`, `README.fr.md`, `docs/installation*.md`, champ « Game » de `.github/ISSUE_TEMPLATE/*.yml`, phrase d'intro du `CLAUDE.md` racine
- [ ] Label `game:<jeu>` sur GitHub (`gh label create game:<jeu> --color 1d76db`)
- [ ] Liens de doc officielle dans `.claude/CLAUDE.md` (« Doc officielle »)
- [ ] `src/main/games/<jeu>/CLAUDE.md` (résultats du test réel, ⚠️ pour chaque écart avec la doc officielle, ligne « Données écrites » de l'inventaire) + renvoi d'une ligne dans `src/renderer/src/games/<jeu>/CLAUDE.md`
- [ ] Nouvel appel réseau éventuel → `docs/code-signing*.md`
