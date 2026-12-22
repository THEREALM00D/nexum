# Configuration du serveur

🇬🇧 [English](configuration.md) | 🇫🇷 Français

Chaque jeu a sa propre page **Configuration**. Cette page concerne **Palworld** : un éditeur graphique du fichier `PalWorldSettings.ini`.

- **Valheim** : réglages de lancement (nom, monde, mot de passe, modificateurs), transmis au serveur au démarrage. Tant que vous n'avez pas choisi de nom, le serveur s'appelle « Serveur Valheim - hébergé par Nexum », dans la langue de Nexum
- **Astroneer** : les fichiers `Engine.ini` et `AstroServerSettings.ini`. Modifiez-les uniquement serveur arrêté : Astroneer ne conserve pas les changements faits pendant qu'il tourne
- **RuneScape: Dragonwilds** : voir [sa page](dragonwilds.fr.md)
- **Enshrouded** : voir [sa page](enshrouded.fr.md)
- **ARK: Survival Ascended** : voir [sa page](ark.fr.md)
- **Arma Reforger** : voir [sa page](arma-reforger.fr.md)
- **Arguments de lancement** : tous les jeux, voir [plus bas](#arguments-de-lancement)

Si vous quittez une page avec des modifications non enregistrées (menu, autre serveur, bouton d'une notification, étape de l'assistant), Nexum demande d'abord : **Continuer l'édition** reste sur la page avec vos modifications, **Quitter sans enregistrer** part sans enregistrer. Cela vaut pour toutes les pages de configuration, la planification, les arguments de lancement et les éditeurs de fichiers de mods.

## Fichier source

```
{serverPath}/Pal/Saved/Config/WindowsServer/PalWorldSettings.ini
```

Nexum lit ce fichier au chargement de la page **Configuration** et écrit les modifications quand vous cliquez sur **Enregistrer**.

> ⚠️ Le serveur doit être **redémarré** pour que les changements prennent effet.

## Presets de difficulté

Trois presets prédéfinis modifient une vingtaine de paramètres en un clic :

### Casual

- XP, capture et drop ×2 à ×3
- Dégâts subis très réduits
- Régénération rapide
- Pas de pénalité de mort
- Pas d'invasions

### Normal

- Tous les paramètres aux valeurs par défaut Palworld

### Hard

- XP et capture réduits (×0.8)
- Dégâts subis augmentés
- Pénalité de mort active
- Invasions activées

## Paramètres principaux

### Serveur

| Paramètre            | Description                                     |
| -------------------- | ----------------------------------------------- |
| `ServerName`         | Nom affiché dans la liste des serveurs          |
| `ServerDescription`  | Description courte                              |
| `AdminPassword`      | Mot de passe admin (requis pour l'API REST)     |
| `ServerPassword`     | Mot de passe d'accès au serveur (vide = public) |
| `ServerPlayerMaxNum` | Nombre maximal de joueurs (défaut 32)           |
| `PublicPort`         | Port d'écoute du jeu (défaut 8211, UDP)         |
| `Region`             | Région d'hébergement                            |

### API REST

| Paramètre        | Description                                      |
| ---------------- | ------------------------------------------------ |
| `RESTAPIEnabled` | Active l'API REST locale (recommandé pour Nexum) |
| `RESTAPIPort`    | Port HTTP de l'API (défaut 8212)                 |

> **Important** : avec l'API REST activée, Nexum peut afficher les joueurs, gérer kick/ban, et arrêter proprement le serveur avec sauvegarde.

### RCON

| Paramètre     | Description              |
| ------------- | ------------------------ |
| `RCONEnabled` | Active le protocole RCON |
| `RCONPort`    | Port RCON (défaut 25575) |

### Gameplay (extraits)

| Paramètre                | Description                                               |
| ------------------------ | --------------------------------------------------------- |
| `Difficulty`             | Difficulté globale (None / Easy / Normal / Hard)          |
| `DayTimeSpeedRate`       | Vitesse du jour                                           |
| `NightTimeSpeedRate`     | Vitesse de la nuit                                        |
| `ExpRate`                | Multiplicateur d'XP                                       |
| `PalCaptureRate`         | Taux de capture des Pals                                  |
| `DeathPenalty`           | Pénalité à la mort (None / Item / ItemAndEquipment / All) |
| `bIsPvP`                 | Active le PvP                                             |
| `bEnableInvaderEnemy`    | Active les raids/invasions                                |
| `bEnableFriendlyFire`    | Tir allié                                                 |
| `bEnableNonLoginPenalty` | Décompte du temps offline pour les bases                  |

> Plus de **170 paramètres** sont accessibles dans l'éditeur. Voir la [doc officielle Palworld](https://docs.palworldgame.com) pour la liste complète.

## Sauvegarde de la configuration

Le bouton **Enregistrer** :

1. Écrit toutes les valeurs modifiées dans `PalWorldSettings.ini`
2. Préserve la structure et la section `[/Script/Pal.PalGameWorldSettings]`
3. Affiche une notification de succès ou d'erreur

> Si le serveur est en cours, **redémarrez-le** depuis le Dashboard pour appliquer les changements.

## Arguments de lancement

Chaque jeu a une carte **Arguments de lancement**. Palworld : page **Installation** ; ARK : **Configuration → Essentiels → Avancé** ; autres jeux : section **Avancé** de leur page **Configuration**. Les changements s'appliquent au prochain démarrage du serveur.

**Arguments connus** : à cocher, sans connaître leur syntaxe. L'argument exact est affiché sous chaque description. Ceux qui prennent une valeur ont un champ, rempli avec le défaut du jeu quand il y en a un.

| Jeu      | Arguments connus                                                                                                                                                                                                                                    |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Palworld | Lobby public (`-publiclobby`), drapeaux de performance multi-thread (`-useperfthreads -NoAsyncLoadingThread -UseMultithreadForDS`), nombre de threads du serveur (`-NumberOfWorkerThreadsServer=`), API des données de jeu (`-enable-gamedata-api`) |
| Valheim  | Intervalle de sauvegarde (`-saveinterval`), sauvegardes du jeu (`-backups`, `-backupshort`, `-backuplong`), identifiant d'instance (`-instanceid`), clés de monde `-setkey nobuildcost`, `playerevents`, `passivemobs`, `nomap`                     |

Les autres jeux n'ont pas d'argument documenté que Nexum ne règle pas déjà ailleurs : seulement des arguments perso.

**Arguments perso** : une ligne par argument, avec sa valeur (`-log`, `-port 2456`). Décochez une ligne pour ne plus l'envoyer sans la supprimer ; la corbeille la supprime.

L'enregistrement est refusé tant qu'un argument coché a une valeur vide ou invalide (nombre entier attendu, ou valeur sans espace) ou qu'une ligne perso est vide : le champ affiche l'erreur.

> Mise à jour depuis une ancienne version : l'ancien champ de texte est devenu des lignes perso activées, et un argument de la liste qui y était écrit tel quel (`-saveinterval 600`) est devenu l'argument connu coché. Les anciennes cases **Lobby public** et **Flags de performance** de Palworld gardent leur état. Les arguments connus partent maintenant avant les arguments perso.

La page **Logs** montre les arguments vraiment envoyés à chaque démarrage (`[Manager] Arguments : …`).

## Conseils

- **Activez RESTAPI** dès le départ pour profiter de toutes les fonctionnalités de Nexum
- Définissez un **mot de passe admin fort** : il sert à l'API REST et au RCON
- **Sauvegardez votre INI** avant de tester un preset (le bouton de preset écrase les valeurs concernées)
