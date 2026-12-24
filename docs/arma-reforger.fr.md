# Arma Reforger

🇬🇧 [English](arma-reforger.md) | 🇫🇷 Français

Nexum fait tourner le serveur officiel **Arma Reforger Server** (gratuit, application Steam 1874900). Cette page décrit ce qui est propre à Arma Reforger ; les autres pages ([installation](installation.fr.md), [réseau](network.fr.md), [sauvegardes](backups.fr.md)…) s'appliquent comme d'habitude.

## Installation

Passez par l'assistant de démarrage (ou **Serveurs → Ajouter un serveur**) et choisissez **Arma Reforger** :

- **Installer un nouveau serveur** : Nexum télécharge le serveur avec SteamCMD (environ 12 Go).
- **J'ai déjà un serveur** : choisissez le dossier qui contient `ArmaReforgerServer.exe`.

Configuration requise : Windows 64 bits. Le serveur occupe environ **2 Go de RAM** sur un scénario officiel sans personne de connecté, davantage avec des joueurs, des IA et des mods : prévoyez **4 Go** ou plus, et **20 Go** d'espace disque libre. Jusqu'à 128 joueurs.

Nexum démarre toujours le serveur avec le fichier `config.json` du dossier du serveur et le dossier `profile` à côté (logs, sauvegardes, mods téléchargés). Si `config.json` n'existe pas, Nexum le crée avec des réglages par défaut (scénario Conflict - Everon). Si vous aviez déjà un fichier de config ailleurs, copiez-le dans le dossier du serveur sous le nom `config.json`.

## Configuration

La page **Configuration** modifie `config.json`. Elle a deux onglets : **Réglages** (ci-dessous) et [**Fichier brut**](#fichier-brut).

| Section                   | Contenu                                                                                                                                                                         |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Serveur                   | Nom du serveur (celui que cherchent les joueurs), scénario, joueurs max (1 à 128), visible dans la liste des serveurs, crossplay, plateformes acceptées, mods requis par défaut |
| Mots de passe et admins   | Mot de passe du serveur, mot de passe admin, liste des admins                                                                                                                   |
| Jeu                       | Vue à la première personne seulement, radio entre factions, BattlEye, distances de vue, distance minimale de l'herbe, interface vocale, validation rapide                       |
| IA                        | Limite d'IA, désactiver les IA                                                                                                                                                  |
| Joueurs et file d'attente | Taille de la file d'attente, réservation de place, intervalle de sauvegarde des joueurs, synchronisation de la liste des joueurs                                                |
| Sauvegarde de la partie   | Intervalle de sauvegarde auto, ID de hive                                                                                                                                       |
| Réseau                    | Port de jeu (UDP 2001 par défaut), port et adresse publics, port de requête (UDP 17777 par défaut)                                                                              |
| Avancé                    | Arrêt automatique, rapports de plantage, chemins des IA en mémoire, adresses d'écoute, [arguments de lancement](configuration.fr.md#arguments-de-lancement)                     |

**Le serveur refuse de démarrer à la moindre valeur invalide** dans `config.json` (clé inconnue, nom de plus de 100 caractères, mot de passe avec un espace, distance de vue hors limites…). Nexum applique les mêmes règles à l'enregistrement et avant chaque démarrage, et vous dit quelle valeur corriger. Avant chaque enregistrement, le fichier précédent est gardé sous `config.json.backup`. Les clés que cette page ne gère pas (`mods`, `rcon`…) restent telles quelles ; les mods se gèrent dans la [page Mods](#mods).

Vous pouvez enregistrer serveur lancé : le serveur ne réécrit pas `config.json`, la modification s'applique au prochain démarrage.

Un réglage absent de votre `config.json` affiche sa valeur par défaut. Nexum ne remplit pas votre fichier de réglages facultatifs (plateformes, herbe, IA, file d'attente, sauvegarde, adresses d'écoute…) : il ne les écrit que si vous les changez.

**Scénario** : choisissez un scénario officiel dans la liste, ou celui d'un mod actif (affiché `Scénario (Mod)` une fois le mod dans la [page Mods](#mods)), ou tapez l'ID d'un scénario (`{GUID}Missions/nom.conf`). Chaque scénario a sa propre sauvegarde : revenir à un scénario reprend la partie là où elle en était.

**Admins** : un joueur devient admin en tapant `#login <mot de passe admin>` dans le chat du jeu. Les joueurs de la liste **Admins** (IdentityId ou SteamID, un par ligne, 20 au plus) sont admins sans mot de passe.

**Plateformes acceptées** : sans crossplay, le serveur en accepte une seule ou toutes. Avec deux, il refuse de démarrer (vérifié).

**ID de hive** : une sauvegarde appartient à son ID de hive. ⚠️ Avec un autre ID, le serveur commence une nouvelle partie au lieu de reprendre celle en cours (vérifié).

**Adresses d'écoute** : laissez-les telles quelles, sauf si ce PC a plusieurs adresses. Avec une adresse qui n'est pas celle de ce PC, le serveur ne démarre pas (vérifié).

**Arguments de lancement** : Nexum ajoute toujours `-config` et `-profile`. La section **Avancé** propose les arguments utiles : `-maxFPS` (60, coché par défaut), `-logStats`, `-freezeCheck`, `-aiLimit`, `-aiPartialSim`, `-disableCrashReporter`. La limite d'IA et les rapports de plantage ont aussi leur réglage dans `config.json` : n'utilisez que l'un des deux. La page vous prévient si les deux sont réglés.

### Fichier brut

Cet onglet montre tout `config.json` en texte, pour changer un réglage qui n'a pas de champ ou réparer un fichier que le serveur ne peut pas lire. ⚠️ Les mots de passe y sont visibles.

- Les erreurs de syntaxe et les clés écrites deux fois sont signalées avec leur ligne, et bloquent l'enregistrement. **Mettre en forme** place un réglage par ligne sans changer les valeurs.
- Nexum refuse d'enregistrer une valeur invalide pour un réglage qu'il connaît. Il ne peut pas contrôler les autres clés, ni la liste des mods : le serveur refuse de démarrer si une clé lui est inconnue.
- Le texte est enregistré exactement comme vous l'avez tapé, et le fichier précédent est gardé sous `config.json.backup`. Si le fichier a changé depuis son ouverture, Nexum ne l'écrase pas : annulez vos modifications pour le recharger.

## Mods

La page **Mods** gère les mods du serveur, venus du [Workshop d'Arma Reforger](https://reforger.armaplatform.com/workshop). Nexum écrit la liste dans `config.json` (`mods`) : **le serveur télécharge lui-même les mods et leurs dépendances à chaque démarrage**, dans `profile\addons`, et les met à jour. Les changements faits serveur lancé s'appliquent au prochain démarrage. Les joueurs n'installent rien : le jeu télécharge les mods du serveur quand ils le rejoignent.

- **Ajouter** un mod par son ID (16 caractères) ou en collant l'adresse de sa page du Workshop. Nexum vérifie sur le Workshop qu'il existe : un ID inconnu empêche le serveur de démarrer (vérifié).
- Onglet **Parcourir le Workshop** : rechercher des mods, les trier par nombre d'abonnés (par défaut), popularité ou du plus récent, les filtrer par catégorie, et cliquer sur **Ajouter**. Chaque résultat affiche ses abonnés et sa part d'avis positifs. Le Workshop cherche aussi dans les ID des mods : avec un mot court fait de chiffres et de lettres de A à F, comme `ace`, des mods sans rapport passent en premier. Ajoutez un mot (`ace medical`). Trié par abonnés, le Workshop peut sauter quelques mods qui ont le même nombre d'abonnés (souvent 0) : changez de tri pour tous les voir.
- Chaque mod affiche son auteur, sa taille, la version téléchargée par le serveur et le nombre de scénarios qu'il apporte. Ses **dépendances** (dépendances des dépendances comprises) sont repliées dessous, avec leur taille totale : le serveur les télécharge avec le mod, inutile de les ajouter.
- **Version** : **Dernière** (le serveur met le mod à jour à chaque démarrage) ou une version épinglée. Un mod épinglé en retard sur le Workshop affiche une puce avec la version plus récente. ⚠️ Une ancienne version peut ne plus marcher avec le jeu à jour : le serveur refuse alors de démarrer (vérifié avec un mod dont les scripts ne compilent plus). Choisissez **Dernière** pour repartir.
- L'interrupteur **désactive** un mod : Nexum le retire de `config.json` (le serveur ignore toute autre façon de le désactiver, vérifié) et le garde dans la liste, avec sa version, pour le réactiver plus tard.
- Les scénarios des mods actifs apparaissent dans la liste **Scénario** de la page Configuration. ⚠️ Si vous désactivez ou retirez le mod dont vient le scénario choisi, le serveur refuse de démarrer (vérifié) : la page vous prévient.
- Une puce **Absent du Workshop** signale un mod retiré du Workshop : le serveur peut refuser de démarrer avec lui.

Le serveur garde les fichiers d'un mod retiré de la liste : il apparaît sous **Téléchargés par le serveur, pas dans la liste**, en bas de la liste, d'où vous pouvez le rajouter. **Nettoyer le dossier des mods** (serveur arrêté) les supprime et affiche la place libérée. Les mods de la liste (même désactivés), leurs dépendances et les mods d'un autre serveur Nexum installé dans le même dossier ne sont jamais touchés, ni les sauvegardes. Nexum lit les dépendances dans les mods téléchargés : le nettoyage marche aussi hors ligne. Si un téléchargement est incomplet, elles sont illisibles : cette section reste masquée jusqu'à ce que le serveur ait fini de télécharger le mod (démarrez-le une fois).

### Réglages des mods

Certains mods, comme [ACE](https://anvil.acemod.org) ou WCS, lisent leurs réglages serveur dans le bloc `missionHeader` de `config.json`. L'onglet **Réglages des mods** modifie ce bloc seulement ; le reste du fichier n'est pas touché, et le fichier précédent est gardé sous `config.json.backup`.

1. Dans la doc du mod, copiez le modèle `missionHeader` (ACE en donne un par module).
2. Cliquez sur **Ajouter un modèle** et collez-le tel quel. Nexum l'ajoute aux réglages déjà présents. Pour une même clé, la valeur du modèle remplace l'ancienne.
3. Changez les valeurs dans l'éditeur, puis cliquez sur **Enregistrer**. Le serveur les applique à son prochain démarrage.

Par exemple, avec ACE Compass et ACE Finger, les deux modèles se retrouvent dans le même bloc `m_ACE_Settings`. Nexum indique la ligne d'une erreur de JSON, et refuse une clé écrite deux fois dans le même bloc, car une des deux valeurs serait perdue.

- ⚠️ **Gardez toutes les clés du modèle**, même celles que vous ne changez pas : une clé absente peut valoir 0 au lieu de sa valeur par défaut.
- ⚠️ **Le jeu ne signale pas les erreurs** : le serveur démarre avec une clé mal écrite ou une valeur du mauvais type, sans aucun message dans les logs (vérifié). Si un réglage n'a pas d'effet, vérifiez son nom dans la doc du mod.
- Tous les mods n'ont pas de réglages : RHS - Status Quo n'en a pas. D'autres utilisent leur propre fichier : voir [Fichiers des mods](#fichiers-des-mods).
- Les réglages d'un mod retiré de la liste restent dans ce bloc et n'ont aucun effet. Supprimez-les dans l'éditeur si vous n'en avez plus besoin.
- Les réglages du scénario lui-même (`m_sName`, `m_iPlayerCount`…) sont dans le même bloc : ils apparaissent donc aussi ici.

### Fichiers des mods

D'autres mods, comme Freedom Fighters ou Server Admin Tools, gardent leurs réglages dans leur propre fichier, dans le dossier `profile\profile` du serveur. L'onglet **Fichiers des mods** liste les fichiers JSON de ce dossier et de ses sous-dossiers, et permet de les modifier.

1. Démarrez le serveur une fois avec le mod : c'est en général à ce moment que le mod crée son fichier. Puis arrêtez le serveur.
2. Ouvrez le fichier depuis la liste. S'il tient sur une seule ligne, cliquez sur **Mettre en forme** pour avoir un réglage par ligne. Les valeurs ne changent pas.
3. Changez les valeurs, puis cliquez sur **Enregistrer**. Le mod les lit au prochain démarrage.

- **L'enregistrement demande un serveur arrêté**, car un mod peut réécrire son fichier pendant que le serveur tourne. Vous pouvez quand même ouvrir un fichier pour le lire.
- Nexum indique la ligne d'une erreur de JSON et n'enregistre pas le fichier tant qu'elle n'est pas corrigée. Il ne connaît pas les réglages de chaque mod : pour leurs noms et leurs valeurs, voyez la doc du mod.
- La version précédente est gardée à côté du fichier, en `.backup`. Ces fichiers font aussi partie des [sauvegardes de la configuration](backups.fr.md#fichiers-de-configuration) et de l'[export d'un serveur](moving.fr.md).
- Les sauvegardes de partie, les bases de données des mods (dossiers dont le nom commence par un point), les fichiers de plus de 5 Mo et `ServerAdminTools_Stats.json` (statistiques réécrites en continu) ne sont pas listés. Pour un fichier d'un autre format, cliquez sur **Ouvrir le dossier**.
- ⚠️ Ces fichiers peuvent contenir des secrets, comme l'adresse d'un webhook Discord. Vérifiez-les avant de les partager.

## Rejoindre le serveur

La carte **Rejoindre le serveur** du Dashboard affiche tout ce qu'il faut donner à vos amis :

- **Nom à chercher dans le jeu** : le nom du serveur, dans la liste des serveurs du jeu (si **Visible dans la liste des serveurs** est activé).
- **Code « Direct Join »** : un code à 10 chiffres donné par les serveurs d'Arma Reforger, à taper dans **Direct Join** dans le jeu. Il change à chaque démarrage du serveur.
- **Même réseau** : `IP:2001`.
- **Depuis Internet** : redirigez **UDP 2001** sur votre box vers ce PC, et appliquez les règles de pare-feu de la page **Réseau**.

Seul le port de jeu sert à rejoindre. Le port de requête (UDP 17777) répond aux requêtes Steam (listes de serveurs) ; inutile de le rediriger.

## Deuxième serveur sur le même PC

Changez le port de jeu, le port public et le port de requête (par exemple 2002, 2002 et 17778). Nexum refuse de démarrer un serveur dont le port est déjà pris par un autre serveur lancé (quel que soit le jeu) et vous dit lequel. Si vous avez copié le dossier du premier serveur et que [RCON](#joueurs) est activé, changez aussi `port` dans le bloc `rcon` de `config.json` (par exemple 20000).

## Arrêt et sauvegardes

L'arrêt est **propre** : Nexum envoie au serveur un signal CTRL+Pause, le serveur sauvegarde la partie et s'arrête en quelques secondes. Le [redémarrage planifié](scheduling.fr.md) fonctionne de la même façon, mais les joueurs ne peuvent pas être prévenus en jeu (le jeu n'a pas de commande pour leur écrire).

Le jeu sauvegarde de lui-même environ toutes les 10 minutes et à l'arrêt, dans `profile\profile\.save\game` (un dossier par scénario), et reprend la partie tout seul au démarrage suivant. Les [sauvegardes](backups.fr.md) de Nexum zippent ce dossier, avec la base des mods de persistance comme Freedom Fighters (`profile\profile\.db` : personnages, villes, véhicules), que le jeu écrit en même temps. Restaurer une sauvegarde remet les deux, toujours accordés. Une sauvegarde faite serveur lancé contient la dernière sauvegarde du jeu.

À savoir : un serveur lancé par Nexum s'arrête quand Nexum quitte. Nexum vous le demande d'abord et l'arrête proprement (voir [Quitter Nexum avec des serveurs en ligne](installation.fr.md#quitter-nexum-avec-des-serveurs-en-ligne)).

## Logs

Le serveur écrit son log dans un nouveau dossier à chaque démarrage (`profile\logs\logs_<date>\console.log`) ; Nexum suit ce fichier et l'affiche dans la page **Logs**, sans les nombreuses lignes techniques que le jeu écrit au chargement (moteur, ressources, scripts compilés, avertissements d'entités) ni le bloc « Resource leaks » écrit à l'arrêt, ni les cinq lignes `[RCON]` que le serveur ajoute chaque fois que Nexum lit la liste des joueurs. Le fichier de session et l'export (**Copier**, **Enregistrer**) contiennent tout. Quand vous copiez ou enregistrez un log pour signaler un bug, l'IP publique, le code « Direct Join » et l'IdentityId des joueurs sont masqués.

## Joueurs

Nexum lit la liste des joueurs par **RCON**, la console d'administration à distance du serveur. Elle est désactivée par défaut :

1. Arrêtez le serveur.
2. Sur le Dashboard, cliquez sur **Activer RCON**. Nexum ajoute un bloc `rcon` à `config.json`, avec un mot de passe aléatoire.
3. Démarrez le serveur.

Le Dashboard affiche alors le nombre de joueurs connectés, et la page **Joueurs** garde l'historique : nom, temps de jeu, sessions. L'identifiant affiché sous chaque nom est l'IdentityId du joueur, celui à mettre dans la liste **Admins**. Le serveur ne donne pas l'adresse IP des joueurs. La liste est lue toutes les 30 secondes : un passage plus court peut ne pas être compté.

L'accès créé par Nexum n'est joignable que depuis ce PC et ne permet que de lire la liste des joueurs : il n'y a aucun port à ouvrir. Il utilise le port UDP 19999, ou le suivant libre si un autre de vos serveurs l'utilise. Si `config.json` a déjà un bloc `rcon` avec un mot de passe, Nexum s'en sert sans le modifier.

L'expulsion et le bannissement se font en jeu, par un admin connecté.
