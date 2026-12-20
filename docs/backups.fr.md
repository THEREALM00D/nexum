# Sauvegardes

🇬🇧 [English](backups.md) | 🇫🇷 Français

Sauvegardes ZIP des mondes de chaque serveur.

## Que sauvegarde-t-on ?

**Palworld** : Nexum zippe le dossier suivant :

```
{serverPath}/Pal/Saved/SaveGames/
```

Ce dossier contient :

- L'état du monde (terrain, structures, Pals)
- Les inventaires et progressions des joueurs
- La liste des bans
- Les paramètres de la sauvegarde

> Le fichier `PalWorldSettings.ini` n'est **pas** inclus dans la sauvegarde — il est dans `Pal/Saved/Config/WindowsServer/`.

**Valheim** : Nexum zippe le dossier `worlds_local` (dans `%USERPROFILE%\AppData\LocalLow\IronGate\Valheim`, ou dans le **Dossier de sauvegardes** choisi dans **Configuration**), et la carte partagée du mod ValheimPlus (`BepInEx\vplus-data` dans le dossier du serveur) quand elle existe. Ce dossier contient la carte de chaque monde des serveurs installés dans le même dossier : restaurer une sauvegarde les ramène toutes à cette date.

**Astroneer** : Nexum zippe `{serverPath}/Astro/Saved/SaveGames/`.

**RuneScape: Dragonwilds** : Nexum zippe `{serverPath}/RSDragonwilds/Saved/SaveGames/` (tous les mondes du serveur, un fichier `.sav` chacun). La même page contient une carte **Mondes** pour choisir le monde chargé au démarrage et importer un monde solo, voir [RuneScape: Dragonwilds](dragonwilds.fr.md).

**Enshrouded** : Nexum zippe le dossier des sauvegardes du serveur (`savegame` par défaut, ou le dossier choisi dans **Configuration → Avancé**) : le monde `world0.ksd` et les copies que le jeu garde dans `savegame/backup`. Voir [Enshrouded](enshrouded.fr.md).

**ARK: Survival Ascended** : Nexum zippe le dossier du monde de la carte choisie (`ShooterGame\Saved\SavedArks\<carte>`, ou `ShooterGame\Saved\<dossier du monde>\<carte>` quand le champ **Dossier du monde** est rempli), sans les copies complètes que le jeu garde à côté (fichiers `.arkrbf` et `.bak`, environ 6 fois la taille du monde). Avec RCON activé, Nexum demande au serveur de sauvegarder (`SaveWorld`) juste avant de zipper un serveur lancé. Nexum zippe aussi les données des mods (`ShooterGame\Saved\SaveGames` : panneau d'admin, structures, familiers…). Voir [ARK: Survival Ascended](ark.fr.md).

**Arma Reforger** : Nexum zippe le dossier des sauvegardes du jeu `profile\profile\.save\game` (un dossier par scénario) et la base des mods de persistance comme Freedom Fighters (`profile\profile\.db` : personnages, villes, véhicules). Voir [Arma Reforger](arma-reforger.fr.md).

> Les données des mods sont rangées dans le ZIP sous `nexum-extra\`, à côté du monde. Elles sont restaurées avec lui : les deux restent toujours accordés.

## Configuration

### Dossier de sauvegarde

Par défaut : `{userData}/servers/<id du serveur>/backups` (typiquement `%APPDATA%\Nexum\servers\<id du serveur>\backups`). Les installations d'origine ServerForge y sont déplacées automatiquement depuis `%APPDATA%\server-forge`, avec leurs sauvegardes et leurs réglages.

Vous pouvez choisir un autre dossier (disque externe, NAS) via le bouton **dossier**. Rechoisir le dossier par défaut revient au réglage par défaut : le dossier suit alors le dossier de données de Nexum.

### Rotation

Le champ **Sauvegardes à conserver** définit combien de backups sont gardés. Quand le nombre est dépassé, les plus anciennes sont supprimées automatiquement.

- `0` : pas de rotation, tout est conservé
- jusqu'à `1000`
- `10` (défaut) : garde les 10 plus récentes

Les sauvegardes faites **avant une mise à jour** (voir plus bas) sont comptées à part : avec `10`, Nexum garde les 10 dernières sauvegardes normales **et** les 10 dernières d'avant mise à jour. Une série de sauvegardes automatiques ne fait donc jamais disparaître la copie du monde d'avant le patch.

Les [sauvegardes verrouillées](#verrouiller-une-sauvegarde) ne comptent pas et ne sont jamais supprimées par la rotation.

### Sauvegarde automatique

Sélecteur d'intervalle :

| Option     | Fréquence              |
| ---------- | ---------------------- |
| Désactivée | Pas de sauvegarde auto |
| 15 min     | Toutes les 15 minutes  |
| 30 min     | Toutes les 30 minutes  |
| 1 h        | Chaque heure           |
| 3 h        | Toutes les 3 heures    |
| 6 h        | Toutes les 6 heures    |
| 12 h       | Toutes les 12 heures   |
| 1 jour     | Une fois par jour      |

> La sauvegarde automatique tourne **uniquement quand le serveur est en cours d'exécution**.

Chaque serveur lancé est sauvegardé à son propre intervalle, qu'il soit sélectionné dans Nexum ou non. La première sauvegarde a lieu un intervalle après le démarrage du serveur, et le décompte repart de zéro à son arrêt. Quand plusieurs serveurs sont dus en même temps, leurs sauvegardes passent l'une après l'autre : les serveurs lancés ne se disputent pas le disque et le processeur.

### Sauvegarde d'un serveur lancé

Une sauvegarde faite serveur lancé (sauvegarde automatique, bouton **Créer une sauvegarde**, sauvegarde avant une mise à jour de mods) suit ces étapes :

1. **Palworld** : Nexum demande d'abord au serveur de sauvegarder via l'API REST (`/v1/api/save`) ; la sauvegarde contient donc le monde tel qu'il est à cet instant. L'API REST doit être activée dans **Configuration**. Sans elle (ou si le serveur ne répond pas), la sauvegarde contient la dernière sauvegarde automatique du jeu (réglage `AutoSaveSpan`).
2. **Autres jeux** : ils ne savent pas sauvegarder sur commande, la sauvegarde contient donc le dernier enregistrement écrit par le jeu :

   | Jeu                    | Sauvegarde automatique du jeu                                |
   | ---------------------- | ------------------------------------------------------------ |
   | Valheim                | Toutes les 30 min par défaut, et à l'arrêt                   |
   | Astroneer              | `AutoSaveGameInterval` (900 s par défaut, **Configuration**) |
   | RuneScape: Dragonwilds | Toutes les 5 min                                             |
   | Enshrouded             | Environ toutes les 5 min, et à l'arrêt                       |
   | Arma Reforger          | Environ toutes les 10 min, et à l'arrêt                      |
   | ARK (sans RCON)        | `AutoSavePeriodMinutes` (15 min par défaut)                  |

3. Nexum attend que le jeu ait fini d'écrire ses fichiers de sauvegarde (aucun fichier modifié depuis 5 s, 30 s au plus) avant de zipper : un fichier n'est jamais pris à moitié écrit. Si le jeu écrit de nouveau pendant la création du ZIP, le ZIP est refait une fois.

Les logs du serveur disent ce qui s'est passé, par exemple `Sauvegarde créée : backup-….zip` suivi de `La sauvegarde contient la dernière sauvegarde écrite par le jeu (14:32:05).` Pour avoir la toute dernière progression d'un jeu sans commande de sauvegarde, arrêtez le serveur (il sauvegarde à l'arrêt) puis sauvegardez.

### Sauvegarde avant chaque mise à jour

Option **Sauvegarder le monde avant chaque mise à jour**, activée par défaut. Un patch du jeu ou d'un mod qui casse le monde ne fait plus perdre de progression. Nexum sauvegarde le monde :

- avant chaque mise à jour du jeu depuis la page **Installation** (et l'assistant de démarrage) ;
- avant la mise à jour du jeu faite par le [redémarrage planifié](scheduling.fr.md) ;
- avant **Mettre à jour** et **Tout mettre à jour** sur la page Mods (Valheim), une seule sauvegarde pour toute la série.

Ces sauvegardes s'appellent `backup-YYYY-MM-DD_HH-MM-SS-before-update.zip` et portent la mention **Avant mise à jour** dans la liste. Pour revenir en arrière, restaurez-la serveur arrêté (et réinstallez l'ancienne version des mods si besoin).

- Rien n'est sauvegardé pour une **première installation** (pas encore de monde) ni si le dossier des mondes n'existe pas encore ou est vide.
- Si la sauvegarde **échoue** (dossier de sauvegarde inaccessible, disque plein…), la mise à jour **n'est pas lancée** et un message l'explique. Corrigez le dossier, ou désactivez l'option pour mettre à jour quand même.

## Actions

### Créer manuellement

Bouton **Créer une sauvegarde** :

1. Zippe le dossier des sauvegardes du jeu (compression niveau 9 = max)
2. Nomme le fichier `backup-YYYY-MM-DD_HH-MM-SS.zip`
3. Applique la rotation si nécessaire
4. Notification de succès

La création peut prendre de quelques secondes à plusieurs minutes selon la taille du monde.

Dans la liste, chaque sauvegarde affiche sa date et sa taille ; survolez la date pour voir le nom du fichier.

### Restaurer

Bouton **Restaurer** sur chaque sauvegarde :

1. Confirmation requise
2. **Le serveur doit être arrêté** (le bouton est désactivé sinon). Quand des données de mods sont restaurées aussi, tous les autres serveurs installés dans le même dossier doivent l'être également.
3. Le dossier des sauvegardes actuel, et les dossiers de données de mods que contient la sauvegarde, sont remplacés par le contenu du ZIP. Un dossier de données de mods qui n'existait pas au moment de la sauvegarde est retiré. Si un dossier ne peut pas être remplacé (fichier ouvert par un autre programme), rien ne change.

Une sauvegarde faite avant que Nexum ne sauvegarde un dossier de données de mods ne restaure que le monde : la confirmation liste les dossiers qui resteront tels quels.

> ⚠️ La restauration **écrase** la sauvegarde actuelle. Faites une sauvegarde manuelle avant de restaurer si vous voulez pouvoir revenir en arrière.

### Verrouiller une sauvegarde

Le bouton **cadenas** de chaque sauvegarde la garde pour de bon, par exemple le monde juste avant le boss final :

1. Cliquez sur le cadenas, ajoutez une note si vous le souhaitez (« Avant le boss final »), puis **Verrouiller**.
2. Le cadenas passe au vert et la note s'affiche sous la date.

Une sauvegarde verrouillée n'est jamais supprimée par la rotation et ne compte pas dans **Sauvegardes à conserver** : avec `10`, Nexum garde toujours les 10 sauvegardes non verrouillées les plus récentes. Elle ne peut pas non plus être supprimée tant qu'elle est verrouillée. Cliquez de nouveau sur le cadenas pour modifier la note ou la **Déverrouiller**.

Les verrous sont enregistrés dans `backups.json`, dans le dossier de sauvegarde.

### Supprimer

Bouton **Supprimer** sur chaque sauvegarde — confirmation requise. Une sauvegarde verrouillée doit d'abord être déverrouillée.

## Fichiers de configuration

L'onglet **Configuration** de la page Sauvegardes (tous les jeux) garde des copies des fichiers de config du jeu, à part du monde :

| Jeu                    | Fichiers                                                                  |
| ---------------------- | ------------------------------------------------------------------------- |
| Palworld               | `PalWorldSettings.ini`, `GameUserSettings.ini`                            |
| ARK                    | `GameUserSettings.ini`, `Game.ini`                                        |
| Astroneer              | `AstroServerSettings.ini`, `Engine.ini`                                   |
| RuneScape: Dragonwilds | `DedicatedServer.ini`                                                     |
| Enshrouded             | `enshrouded_server.json`                                                  |
| Arma Reforger          | `config.json`, [fichiers des mods](arma-reforger.fr.md#fichiers-des-mods) |
| Valheim                | listes admin, bannis et autorisés, dossier `BepInEx/config`               |

Une copie n'est faite que si un fichier a changé depuis la dernière : les copies restent petites et chacune correspond à un vrai changement. Activé par défaut :

- **Sauvegarde automatique** : toutes les heures pendant que le serveur tourne (mêmes choix que la sauvegarde du monde).
- **Sauvegarder avant chaque enregistrement** : quand Nexum écrit un fichier de config du jeu (réglages, listes, réglages d'un mod, reprise d'une ligne de lancement, copie vers d'autres serveurs ARK…, celle-ci même option décochée). Une copie par enregistrement, même quand plusieurs fichiers sont écrits. Pour Valheim, les réglages de la page Configuration sont des arguments de lancement, pas un fichier : ce sont les listes (administrateurs, bannis, autorisés) et les réglages des mods qui créent une copie.
- **Sauvegarder avant chaque démarrage** : le jeu, une mise à jour ou un mod réécrit souvent sa config au démarrage.
- **Sauvegardes à conserver** : 20 par défaut (de 1 à 100), toutes raisons confondues.

Chaque copie affiche sa date, sa raison (**Avant enregistrement**, **Avant démarrage**, **Avant restauration**), les fichiers modifiés depuis la copie précédente et sa taille.

- **Comparer** : compare la copie aux fichiers actuels, fichier par fichier. **− Avant** (en rouge) : ce que la copie contient ; **+ Maintenant** (en vert) : ce qu'il y a aujourd'hui. Seules les lignes modifiées sont affichées, avec deux lignes autour. Les listes de Valheim et les réglages des mods ont un nom lisible (« Liste des administrateurs », « Mod · nom.cfg »). Les mots de passe sont masqués.
- **Restaurer** (serveur arrêté) : remet les fichiers de la copie. La configuration actuelle est d'abord sauvegardée, et chaque fichier garde une copie `.backup`. Un fichier absent de la copie est laissé tel quel.
- **Supprimer** : retire une copie.

Les copies sont dans `<dossier de sauvegarde>\config\`.

## ARK : profils des joueurs

Le niveau, l'expérience et les engrammes d'un joueur sont dans son propre fichier de profil (`<EOS ID>.arkprofile`), à côté du monde. Pour réparer un seul joueur (bug, transfert raté) sans faire reculer tout le monde, la page Sauvegardes d'ARK a un onglet **Profils des joueurs**, à côté de **Monde**.

### Réglages

- **Sauvegarde des profils** : intervalle, les mêmes choix que la sauvegarde du monde, **Désactivée** par défaut. Tourne pendant que le serveur est lancé, et aussi quelques secondes après la déconnexion d'un joueur (le jeu écrit alors le profil ; demande RCON, par lequel Nexum voit qui est en ligne).
- Seuls les profils qui ont **changé** depuis leur dernière sauvegarde sont copiés : un joueur qui n'a pas joué garde ses anciennes versions au lieu de remplir la liste de copies identiques.
- **Sauvegardes à garder par joueur** : de 1 à 100, 10 par défaut.
- **Annoncer chaque sauvegarde en jeu** : un court message dans le chat (RCON) après une sauvegarde planifiée ou **Sauvegarder maintenant**, pas après une déconnexion.

Chaque version contient le `.arkprofile` du joueur, son `.arktributetribe` et le fichier `.arktribe` de sa tribu, copiés tels quels dans `<dossier de sauvegarde>\player-profiles\<dossier du monde>\<carte>\<EOS ID>\<date>\` (`SavedArks`, ou le champ **Dossier du monde**). Les profils sont propres à chaque monde : une autre carte ou un autre dossier du monde affiche ses propres joueurs.

### Restaurer un joueur

La liste affiche chaque joueur (nom, nom du survivant, EOS ID) avec son nombre de sauvegardes ; recherche par nom ou ID. Dépliez un joueur, puis cliquez sur **Restaurer** sur une version, **serveur arrêté** (il réécrirait le profil sinon).

- Le niveau, l'expérience et les engrammes reviennent à cette version.
- Le personnage dans le monde, son inventaire, la tribu et les autres joueurs ne changent pas : ils font partie de la sauvegarde du monde. Le fichier de tribu est gardé dans chaque version pour référence mais jamais restauré, car tous les membres le partagent.
- Le profil actuel est d'abord sauvegardé (même si le jeu vient de l'écrire), pour pouvoir revenir en arrière.

## Bonnes pratiques

- **Activez la sauvegarde auto** dès le départ (toutes les heures par exemple)
- **Vérifiez périodiquement** que les sauvegardes se créent correctement (regardez les logs et les dates)
- **Stockez les sauvegardes sur un autre disque** que celui du serveur (en cas de panne disque)
- **Testez la restauration** au moins une fois pour vérifier que le processus fonctionne
- Laissez **Sauvegarder le monde avant chaque mise à jour** activé : vous pourrez revenir en arrière si une mise à jour du jeu ou d'un mod casse le monde

## Récupération en cas de problème

Si le serveur ne démarre plus après corruption :

1. Arrêtez le serveur dans le Dashboard (s'il est en zombie)
2. Allez dans **Sauvegardes**
3. Restaurez la sauvegarde la plus récente fonctionnelle
4. Redémarrez le serveur

### Valheim : fichiers `.old` intégrés

Valheim garde lui-même une copie de l'état de sauvegarde précédent à côté du fichier actif (`worldname.db.old` / `worldname.fwl.old`), rafraîchie à chaque cycle de sauvegarde. Comme le backup ZIP de Nexum zippe tout le dossier de sauvegarde, ces fichiers `.old` sont déjà inclus automatiquement dans chaque backup. En dépannage rapide, sans même passer par Nexum, vous pouvez en restaurer un manuellement en retirant l'extension `.old` — utile si une corruption est survenue entre deux backups planifiés.
