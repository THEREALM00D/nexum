# ARK: Survival Ascended

🇬🇧 [English](ark.md) | 🇫🇷 Français

Nexum fait tourner le serveur officiel **ARK: Survival Ascended Dedicated Server** (gratuit, application Steam 2430930). Cette page décrit ce qui est propre à ARK ; les autres pages ([installation](installation.fr.md), [réseau](network.fr.md), [sauvegardes](backups.fr.md)…) s'appliquent comme d'habitude.

## Installation

Passez par l'assistant de démarrage (ou **Serveurs → Ajouter un serveur**) et choisissez **ARK: Survival Ascended** :

- **Installer un nouveau serveur** : Nexum télécharge le serveur avec SteamCMD (environ 13 Go).
- **J'ai déjà un serveur** : choisissez le dossier qui contient `ShooterGame` (Nexum cherche `ShooterGame\Binaries\Win64\ArkAscendedServer.exe`). Nexum reprend la carte, les ports, les mods et les options de l'ancienne ligne de lancement : voir [Passer un serveur ARK existant à Nexum](ark-import.fr.md).

Configuration requise : Windows 64 bits et un PC puissant. Le serveur prend environ **10 Go de RAM** à lui seul une fois démarré, sans joueur connecté ; prévoyez **20 Go** d'espace disque libre.

Après **Démarrer**, le serveur met une à deux minutes à être prêt : attendez la ligne `Server has completed startup and is now advertising for join` dans la page **Logs**. Dragontopia demande plus : environ 4 minutes au premier démarrage et 15 Go de RAM.

## Configuration

La page **Configuration** a quatre onglets : **Essentiels**, **Réglages de jeu**, **Listes** et **Fichiers bruts**.

### Essentiels

L'onglet ouvert à l'arrivée, avec tout ce qu'on règle le plus souvent :

| Section                 | Contenu                                                                                                                                                      | Où c'est écrit                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| Serveur                 | Nom de session, carte, joueurs max, mode PvE, plateformes acceptées                                                                                          | Fichier INI et ligne de commande                    |
| Accès et administration | Mot de passe du serveur, mot de passe admin, RCON                                                                                                            | `GameUserSettings.ini`                              |
| Ports                   | Port de jeu (UDP 7777), port de requête (UDP 27015), port RCON (TCP 27020)                                                                                   | Ligne de commande                                   |
| Créatures               | Recréer les créatures sauvages à chaque démarrage (`-ForceRespawnDinos`)                                                                                     | Ligne de commande                                   |
| Cluster                 | Identifiant, dossier personnalisé, blocage des transferts hors cluster                                                                                       | Ligne de commande                                   |
| ServerAPI               | Seulement si ServerAPI est installé : lancer avec ServerAPI, état des plugins                                                                                | Réglages de Nexum ([ServerAPI](#serverapi-plugins)) |
| Avancé                  | BattlEye, dossier du monde (`AltSaveDirectoryName`), [arguments de lancement](configuration.fr.md#arguments-de-lancement) (lignes perso qu'on peut décocher) | Ligne de commande                                   |

`GameUserSettings.ini` se trouve dans `ShooterGame\Saved\Config\WindowsServer`. Les joueurs max ne fonctionnent que sur la ligne de commande : le serveur ignore et réécrit la valeur du fichier INI. Un champ laissé **vide** garde la valeur par défaut, affichée en gris.

**Plateformes acceptées** : `ALL` (défaut) = PC et consoles, cross-plateforme ; `PC` = PC seulement.

**Cartes** : The Island, The Center, Scorched Earth, Aberration, Extinction, Ragnarok, Valguero, Lost Colony, Astraeos, Genesis: Part 1 et Dragontopia. Chaque carte a son propre monde : changer de carte ne supprime pas le précédent. Certaines cartes sont payantes : les joueurs doivent les posséder.

**Carte moddée** (par exemple Svartalfheim) : tapez son nom exact dans le champ **Carte** (`Svartalfheim_WP` ; la description CurseForge de la carte le donne en général) et ajoutez le mod de la carte dans la page [**Mods**](#mods). Lettres, chiffres et `_` seulement.

**Cluster** : **Activer le cluster** crée un identifiant (bouton **Générer** pour en changer) ; copiez-le sur les autres serveurs du cluster. Désactiver puis réactiver reprend l'identifiant enregistré. **Dossier du cluster personnalisé** : dossier partagé des transferts, le même pour tous les serveurs, sans espace dans le chemin.

**Ne mettez jamais de mot de passe dans les arguments de lancement** : le serveur recopie toute sa ligne de commande dans son journal.

Les options de lancement sont aussi dans **Réglages de jeu** : un changement fait dans un onglet apparaît aussitôt dans l'autre, et **Enregistrer** compte toutes les modifications des deux.

### Réglages de jeu

Tous les réglages d'ARK: Survival Ascended (environ 390), rangés par thème : taux et difficulté, joueurs, créatures, élevage, structures, PvP et PvE, tribus, monde et jour/nuit, fabrication, transferts, cryopods et bunkers, administration, interface, et options de lancement. Recherche par nom, description ou clé, et filtre par fichier (**Tous**, **GameUserSettings.ini**, **Game.ini**, **Ligne de commande**) : en vue **Tous**, chaque ligne indique son fichier, pratique pour suivre un guide qui dit « à mettre dans Game.ini ». Survolez l'icône ⓘ pour la description et la valeur par défaut du jeu.

- Un réglage laissé **vide** garde la valeur par défaut du jeu et n'est **pas écrit** dans les fichiers. Un point vert signale un réglage écrit ; le bouton ↺ le remet à sa valeur par défaut (la ligne est retirée).
- Seuls les réglages que vous modifiez sont écrits : le reste des fichiers (clés inconnues, sections des mods) ne bouge pas.
- Les **options de lancement** (`-ServerPlatform`, `-clusterid`…) sont ajoutées à la ligne de commande. Si la même option est déjà dans une ligne d'arguments de lancement activée (onglet Essentiels), c'est celle-ci qui l'emporte. Leurs valeurs ne peuvent contenir ni espace ni guillemet.
- **Autres réglages** : réglages trouvés dans les fichiers que Nexum ne connaît pas encore (ajoutés par une mise à jour du jeu ou à la main). Vous pouvez changer leur valeur.
- **Mod : [Section]** : un groupe par section de mod de `GameUserSettings.ini` et `Game.ini` (`[ArkadeEssentials]`, `[Shiny]`…), avec ses réglages un par un. Nexum ne vérifie pas ces valeurs : la documentation du mod dit ce que chaque clé attend. Les listes (clés écrites plusieurs fois) restent dans **Fichiers bruts**.

### Listes

Les listes de `Game.ini`, enregistrées chacune à part :

- **Stats par niveau** : multiplicateur de chaque point de stat, pour les joueurs, les créatures sauvages et apprivoisées. Ne mettez pas 0 (le jeu le remplace par 1) : 0,01 désactive presque le gain.
- **Tailles de pile** : taille de pile par classe d'objet (`PrimalItemResource_Stone_C`…), avec ou sans le multiplicateur général.
- **Engrammes** : masquer un engramme, changer son coût ou son niveau, retirer son prérequis ; déblocages automatiques ; points d'engramme par niveau ; « seulement les engrammes de la liste ».
- **Spawns** : ajouter, retirer ou remplacer les créatures d'une zone d'apparition (`DinoSpawnEntriesBeach_C`…), poids d'apparition par créature, remplacer une créature par une autre.
- **Coûts de fabrication** : une carte par objet (`PrimalItemArmor_MetalHelmet_C`…) avec les ressources qui remplacent tout son coût : classe de la ressource, quantité et **Type exact** (seule cette ressource compte, pas ses équivalents). Le coût de réparation et le remboursement à la démolition ne changent pas (limite du jeu). Un objet sans ressource n'est pas enregistré, car il deviendrait gratuit. Testé : le serveur démarre avec ces entrées et les garde quand il réécrit `Game.ini`.

Enregistrer une liste réécrit ses entrées : les champs que Nexum ne modifie pas (chances d'apparition, couleurs…) sont gardés, seule la présentation peut changer (`true` devient `True`). Une entrée que Nexum ne sait pas lire est gardée telle quelle et reste modifiable dans **Fichiers bruts**.

### Fichiers bruts

`GameUserSettings.ini` ou `Game.ini` tels quels, pour tout ce que les autres onglets ne couvrent pas (autres listes de `Game.ini`, sections des mods). Les sections `[…]` sont en vert, les clés en clair, les valeurs en gris et les commentaires en italique ; les lignes sont numérotées, chaque section se replie (flèche à côté de son numéro) et **Ctrl+F** cherche dans le fichier. Les lignes longues ne sont pas coupées : faites défiler horizontalement.

### Avant d'enregistrer

**Arrêtez le serveur avant de changer la configuration** : le serveur réécrit `GameUserSettings.ini` et `Game.ini` quand il s'arrête, avec les valeurs lues au démarrage (testé). Nexum bloque tous les onglets tant que le serveur tourne, et les changements s'appliquent au prochain démarrage. Avant chaque enregistrement, le fichier précédent est gardé en `.backup` (`GameUserSettings.ini.backup`, `Game.ini.backup`).

Nexum lit les clés sans tenir compte de la casse, comme le jeu : `serverPVE=True` écrit à la main est le même réglage que `ServerPVE`.

## Mods

La page **Mods** gère les mods [CurseForge](https://www.curseforge.com/ark-survival-ascended) du serveur :

- Onglet **Parcourir CurseForge** : cherchez des mods par nom, triez-les (popularité, mis à jour récemment, téléchargements, nom), filtrez par catégorie (Cartes, Créatures, Structures…) et cliquez sur **Ajouter**. Les mods marqués **Cosmétique** sont réservés aux joueurs : ils ne s'installent pas sur un serveur et l'empêchent de démarrer (testé), ils ne peuvent donc pas être ajoutés. Les mods marqués **PC seulement** ne sont pas cross-plateforme : un serveur est cross-plateforme par défaut et ne démarre pas avec eux (testé) ; ils ne fonctionnent qu'avec **Plateformes acceptées** sur `PC` (page Configuration, onglet **Réglages de jeu**, options de lancement), et les joueurs sur console ne peuvent alors plus rejoindre.
- **Ajoutez** un mod avec son **Project ID** : le nombre affiché sur la page CurseForge du mod, dans _About Project_ (l'adresse de la page ne le contient pas).
- L'**ordre** de la liste est l'ordre de chargement (flèches). Chaque mod est **Actif**, **Passif** ou **Désactivé** :
  - **Actif** : chargé normalement (`-mods=`).
  - **Passif** (`-passivemods=`) : le serveur télécharge le mod et charge ses données, mais ses fonctions sont coupées. À utiliser dans un cluster pour garder les créatures ou objets d'un mod transférables entre serveurs sans qu'ils apparaissent sur cette carte (testé : le serveur démarre et charge le mod en passif). Une puce **Passif** suit le nom du mod, et le compteur l'indique (`13 mods · 1 passif`).
  - **Désactivé** : reste dans la liste mais n'est pas chargé.
- **Recherchez** dans la liste par nom, auteur ou ID ; le compteur indique combien de mods correspondent. Pendant une recherche, les flèches déplacent toujours le mod dans la liste complète.
- Nexum écrit seulement la liste sur la ligne de commande (`-mods=` et `-passivemods=`) : **le serveur télécharge les mods et les met à jour lui-même à chaque démarrage**, en quelques secondes pour de petits mods. Une modification faite serveur lancé s'applique au prochain démarrage.
- Les joueurs n'installent rien : le jeu télécharge les mods du serveur quand ils le rejoignent.
- Une fois un mod téléchargé par le serveur, la page affiche son nom, son logo, son auteur et le fichier installé. Avant, Nexum demande son nom et son logo à CurseForge, et vérifie qu'un ID ajouté existe.

⚠️ Un ID de mod inconnu **empêche le serveur de démarrer** (`Mods not installed` dans les logs). Retirer un mod retire aussi du monde ce qu'il ajoutait (créatures, structures, objets) : faites d'abord une [sauvegarde](backups.fr.md).

Le serveur garde les fichiers d'un mod retiré de la liste : il apparaît dans **Téléchargés par le serveur, pas dans la liste**, en bas de la liste, d'où vous pouvez le rajouter. C'est aussi là qu'apparaissent les mods d'un serveur existant après son premier démarrage dans Nexum. Des mods déjà écrits dans une ligne d'arguments de lancement activée (`-mods=…` ou `-passivemods=…`) sont signalés, avec un bouton pour les déplacer dans la liste ; les lignes décochées restent telles quelles. L'ancienne option de lancement **Mods passifs** (onglet Réglages de jeu) est maintenant dans la liste : ses mods y apparaissent en passifs.

**Nettoyer le dossier des mods** (bouton de cette section, serveur arrêté) supprime les fichiers de ces mods, plus les restes du dossier de téléchargement du serveur (`.temp`), et affiche la place libérée. Les mods de la liste (même désactivés), des arguments de lancement (même les lignes décochées), de l'option **Mod de conversion totale** ou de la liste d'un autre serveur Nexum installé dans le même dossier ne sont jamais touchés, ni le monde. Tous les serveurs de ce dossier doivent être arrêtés. Si un mod supprimé revient dans la liste, le serveur le retélécharge au démarrage suivant (testé). Il n'y a pas d'anciennes versions à nettoyer : le serveur supprime déjà la version précédente d'un mod quand il le met à jour.

## Copier vers d'autres serveurs

Pour avoir les mêmes mods et réglages sur plusieurs cartes : réglez un serveur, puis **Copier vers d'autres serveurs** (**Configuration → Essentiels**, ou page **Mods**). C'est une copie ponctuelle : les serveurs restent ensuite indépendants.

1. Cochez les serveurs à remplir. Ils doivent être **arrêtés**, comme tout autre serveur installé dans le même dossier : ARK réécrit ses réglages quand il s'arrête.
2. Cochez ce qu'il faut copier :

| Case                      | Ce qui est copié                                                                                                                                                                                                                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mods                      | La liste des mods, leur ordre, les mods passifs et désactivés. **Ajouter les mods manquants** garde tout ce que la cible a ; **Remplacer toute la liste** rend la liste identique                                                                                                                              |
| Réglages de jeu et listes | `[ServerSettings]` et le message d'accueil de `GameUserSettings.ini`, et la section du jeu de `Game.ini` (listes comprises). La cible devient identique : un réglage que le serveur copié n'a pas revient au défaut du jeu (sur sa propre ligne de l'aperçu). Le serveur copié doit avoir été démarré une fois |
| Réglages des mods         | Les sections des mods de ces deux fichiers. Celles que la cible est seule à avoir restent                                                                                                                                                                                                                      |
| Options de lancement      | Options de lancement, nombre de joueurs et BattlEye                                                                                                                                                                                                                                                            |
| Cluster                   | Identifiant, dossier et filtre des transferts du cluster                                                                                                                                                                                                                                                       |

3. Lisez **Ce qui va changer**, serveur par serveur, puis copiez.

Jamais copiés : nom de session, mots de passe, RCON, ports, carte, dossier du monde, arguments de lancement, monde, joueurs, et les fichiers que les mods écrivent dans `Saved\SaveGames`. Seuls les réglages enregistrés sont copiés. Le mod de conversion totale suit la case **Mods**.

Nexum garde d'abord une copie des fichiers de réglages de la cible (**Sauvegardes → Configuration**), pour pouvoir les restaurer. La liste des mods et les options de lancement n'y sont pas. ⚠️ Retirer un mod d'un serveur retire ce qu'il a ajouté à son monde : faites d'abord une [sauvegarde](backups.fr.md).

## ServerAPI (plugins)

Quand ServerAPI est installé dans le dossier du serveur (`AsaApiLoader.exe` à côté d'`ArkAscendedServer.exe`, plugins dans `ShooterGame\Binaries\Win64\ArkApi\Plugins`), Nexum lance le serveur par `AsaApiLoader.exe`, avec la même ligne de commande : les plugins sont chargés. Nexum n'installe ni ne met à jour ServerAPI ou ses plugins.

**Configuration → Essentiels → ServerAPI** (affiché seulement si ServerAPI est installé) :

- **Lancer avec ServerAPI** : activé par défaut. Désactivé : Nexum lance `ArkAscendedServer.exe` directement, sans plugin. S'applique au prochain démarrage.
- **Plugins** : nom, version et état au dernier lancement par ServerAPI : **Chargé**, **Échec** (avec le code d'erreur Windows), **En attente** (le serveur démarre, ou s'est arrêté pendant leur chargement), **Pas au dernier lancement** (plugin ajouté depuis). Le bouton à droite relit l'état. Le détail est dans les logs de ServerAPI : `ShooterGame\Binaries\Win64\logs\ArkApi_*.log`.

À chaque démarrage, les logs du serveur reçoivent une ligne avec le nombre de plugins chargés et ceux en échec.

Bon à savoir :

- ServerAPI ne transmet pas le code de sortie du jeu. Tout arrêt que Nexum n'a pas demandé compte comme un plantage, y compris un `DoExit` tapé dans le jeu : avec **Relancer automatiquement après un plantage**, Nexum relance le serveur.
- Après une mise à jour d'ARK, ServerAPI ou un plugin peut ne plus fonctionner avec la nouvelle version tant qu'il n'est pas mis à jour lui-même. Si le serveur plante alors à chaque démarrage, désactivez **Lancer avec ServerAPI** en attendant la mise à jour de ServerAPI et de ses plugins.
- Au démarrage du serveur, ServerAPI télécharge son cache d'adresses depuis ses propres sites et supprime ses anciens logs, avec les autres vieux fichiers de `ShooterGame\Binaries\Win64\logs` (réglage `DeleteOldLogs` de son `config.json`). C'est le serveur du jeu qui le fait, pas Nexum.
- Deux serveurs Nexum installés dans le même dossier partagent ServerAPI et ses logs : la page montre l'état du dernier lancement de l'un ou de l'autre.

## RCON

RCON est la console d'administration à distance du serveur. Nexum en a besoin pour :

- arrêter le serveur proprement : le monde est sauvegardé avant que le serveur ne quitte ;
- sauvegarder le monde juste avant une [sauvegarde](backups.fr.md) d'un serveur lancé ;
- prévenir les joueurs dans le chat du jeu avant un [redémarrage planifié](scheduling.fr.md) (le message est envoyé sans accents : le jeu ne sait pas les afficher) ;
- lister les joueurs connectés dans la page **Joueurs** ;
- renouveler les créatures sauvages après chaque démarrage ou toutes les quelques heures (`DestroyWildDinos`, page [Planification](scheduling.fr.md#créatures-sauvages-ark)).

Nexum active RCON de lui-même pour un nouveau serveur, et crée un mot de passe admin s'il n'y en a pas (vous pouvez le voir et le changer dans **Configuration**). Si vous désactivez RCON, Nexum le respecte, mais l'arrêt du serveur fait alors perdre jusqu'à 15 minutes de progression (le jeu sauvegarde toutes les 15 minutes).

Le port RCON n'est jamais ouvert dans le pare-feu : Nexum ne s'y connecte que depuis ce PC.

## Rejoindre le serveur

La carte **Rejoindre le serveur** du Dashboard affiche tout ce qu'il faut donner à vos amis :

- **Nom à chercher dans le jeu** : le nom de session, dans la liste des serveurs non officiels.
- **Même réseau** : `IP:7777`.
- **Depuis Internet** : redirigez **UDP 7777** (le port de jeu) sur votre box vers ce PC, et appliquez la règle de pare-feu de la page **Réseau**.

## Deuxième serveur sur le même PC

Utilisez un autre port de jeu **et** un autre port de requête (par exemple 7787 et 27016), ainsi qu'un autre port RCON. Nexum refuse de démarrer un serveur dont les ports sont déjà utilisés par un autre serveur lancé (tous jeux confondus) et vous dit lequel.

## Arrêt et sauvegardes

L'arrêt passe par RCON : Nexum demande au serveur de sauvegarder, puis envoie `DoExit` ; le serveur sauvegarde à nouveau le monde et quitte en 20 secondes environ. Sans RCON, le serveur ne peut pas être arrêté proprement (il ignore CTRL+Pause, testé) : Nexum l'arrête directement.

Le monde est dans `ShooterGame\Saved\SavedArks\<carte>` (par exemple `TheIsland_WP\TheIsland_WP.ark`), ou dans `ShooterGame\Saved\<dossier du monde>\<carte>` quand le champ **Dossier du monde** (Configuration → Essentiels, Avancé) est rempli. Le jeu y garde aussi jusqu'à 4 copies complètes du monde (fichiers `.arkrbf`) et une copie anti-corruption (`.bak`). Les [sauvegardes](backups.fr.md) de Nexum laissent ces copies de côté : une sauvegarde ne contient que le monde lui-même, environ 6 fois plus petite. Les sauvegardes contiennent aussi les données des mods (`ShooterGame\Saved\SaveGames`), restaurées avec le monde. Ce dossier est commun à tous les serveurs installés dans le même dossier : restaurer la sauvegarde d'un serveur ramène aussi à cette date les données des mods des autres, et c'est refusé tant que l'un d'eux tourne. Le dossier du cluster (transferts entre cartes) n'est pas sauvegardé : plusieurs serveurs le partagent. Les profils des joueurs (`<EOS ID>.arkprofile`) peuvent aussi être sauvegardés à part et restaurés un joueur à la fois : voir [ARK : profils des joueurs](backups.fr.md#ark--profils-des-joueurs).

Bon à savoir : un serveur démarré par Nexum s'arrête quand Nexum se ferme. Nexum vous le demande d'abord et l'arrête proprement (voir [Quitter Nexum avec des serveurs en ligne](installation.fr.md#quitter-nexum-avec-des-serveurs-en-ligne)).

## Logs

Nexum suit le journal du jeu lui-même (`ShooterGame\Saved\Logs\ShooterGame.log`) : le serveur n'écrit rien d'utile dans sa console. Les lignes de débogage du module de statistiques du jeu sont masquées à l'écran, et les messages Steam habituels d'un serveur dédié ne sont pas affichés comme des erreurs. Le fichier de la session et l'export (**Copier**, **Enregistrer**) contiennent tout. Quand vous copiez ou enregistrez un log pour un rapport de bug, les IP publiques, les identifiants des joueurs et les mots de passe trouvés dans la ligne de commande sont masqués.

## Joueurs

Avec RCON activé, la page **Joueurs** liste les joueurs connectés et garde leur historique (première et dernière connexion, temps de jeu), comme pour Palworld, et le Dashboard affiche le nombre de joueurs connectés. Avec RCON désactivé, le Dashboard et la page **Planification** vous préviennent et proposent de l'activer (serveur arrêté).
