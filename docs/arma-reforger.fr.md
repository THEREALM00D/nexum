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

La page **Configuration** modifie `config.json` :

| Section                 | Contenu                                                                                                                          |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Serveur                 | Nom du serveur (celui que cherchent les joueurs), scénario, joueurs max (1 à 128), visible dans la liste des serveurs, crossplay |
| Mots de passe et admins | Mot de passe du serveur, mot de passe admin, liste des admins                                                                    |
| Jeu                     | Vue à la première personne seulement, radio entre factions, BattlEye, distances de vue                                           |
| Réseau                  | Port de jeu (UDP 2001 par défaut), port et adresse publics, port de requête (UDP 17777 par défaut)                               |
| Avancé                  | [Arguments de lancement](configuration.fr.md#arguments-de-lancement)                                                             |

**Le serveur refuse de démarrer à la moindre valeur invalide** dans `config.json` (clé inconnue, nom de plus de 100 caractères, distance de vue hors limites…). Nexum applique les mêmes règles à l'enregistrement et avant chaque démarrage, et vous dit quelle valeur corriger. Avant chaque enregistrement, le fichier précédent est gardé sous `config.json.backup`. Les clés que Nexum ne gère pas (`mods`, `rcon`, `operating`…) restent telles quelles.

Vous pouvez enregistrer serveur lancé : le serveur ne réécrit pas `config.json`, la modification s'applique au prochain démarrage.

**Scénario** : choisissez un scénario officiel dans la liste, ou tapez l'ID du scénario d'un mod (`{GUID}Missions/nom.conf`). Chaque scénario a sa propre sauvegarde : revenir à un scénario reprend la partie là où elle en était.

**Mods** : Nexum ne gère pas encore les mods d'Arma Reforger. Ajoutez-les à la main dans la liste `mods` de `config.json` ; Nexum les garde quand il enregistre. Le serveur les télécharge au démarrage dans son dossier `profile`.

**Admins** : un joueur devient admin en tapant `#login <mot de passe admin>` dans le chat du jeu. Les joueurs de la liste **Admins** (IdentityId ou SteamID, un par ligne, 20 au plus) sont admins sans mot de passe.

**Arguments de lancement** : Nexum ajoute toujours `-config` et `-profile`. La section **Avancé** propose les arguments utiles : `-maxFPS` (60, coché par défaut), `-logStats`, `-freezeCheck`, `-aiLimit`, `-aiPartialSim`, `-disableCrashReporter`.

## Rejoindre le serveur

La carte **Rejoindre le serveur** du Dashboard affiche tout ce qu'il faut donner à vos amis :

- **Nom à chercher dans le jeu** : le nom du serveur, dans la liste des serveurs du jeu (si **Visible dans la liste des serveurs** est activé).
- **Code « Direct Join »** : un code à 10 chiffres donné par les serveurs d'Arma Reforger, à taper dans **Direct Join** dans le jeu. Il change à chaque démarrage du serveur.
- **Même réseau** : `IP:2001`.
- **Depuis Internet** : redirigez **UDP 2001** sur votre box vers ce PC, et appliquez les règles de pare-feu de la page **Réseau**.

Seul le port de jeu sert à rejoindre. Le port de requête (UDP 17777) répond aux requêtes Steam (listes de serveurs) ; inutile de le rediriger.

## Deuxième serveur sur le même PC

Changez le port de jeu, le port public et le port de requête (par exemple 2002, 2002 et 17778). Nexum refuse de démarrer un serveur dont le port est déjà pris par un autre serveur lancé (quel que soit le jeu) et vous dit lequel.

## Arrêt et sauvegardes

L'arrêt est **propre** : Nexum envoie au serveur un signal CTRL+Pause, le serveur sauvegarde la partie et s'arrête en quelques secondes. Le [redémarrage planifié](scheduling.fr.md) fonctionne de la même façon, mais les joueurs ne peuvent pas être prévenus en jeu (Nexum ne communique pas encore avec la console d'administration du serveur).

Le jeu sauvegarde de lui-même environ toutes les 10 minutes et à l'arrêt, dans `profile\profile\.save\game` (un dossier par scénario), et reprend la partie tout seul au démarrage suivant. Les [sauvegardes](backups.fr.md) de Nexum zippent ce dossier. Une sauvegarde faite serveur lancé contient la dernière sauvegarde du jeu.

À savoir : un serveur lancé par Nexum s'arrête quand Nexum quitte. Nexum vous le demande d'abord et l'arrête proprement (voir [Quitter Nexum avec des serveurs en ligne](installation.fr.md#quitter-nexum-avec-des-serveurs-en-ligne)).

## Logs

Le serveur écrit son log dans un nouveau dossier à chaque démarrage (`profile\logs\logs_<date>\console.log`) ; Nexum suit ce fichier et l'affiche dans la page **Logs**, sans les nombreuses lignes techniques que le jeu écrit au chargement (moteur, ressources, scripts compilés, avertissements d'entités) ni le bloc « Resource leaks » écrit à l'arrêt. Le fichier de session et l'export (**Copier**, **Enregistrer**) contiennent tout. Quand vous copiez ou enregistrez un log pour signaler un bug, l'IP publique et le code « Direct Join » sont masqués.

## Joueurs

Nexum n'a pas encore de liste des joueurs pour Arma Reforger. L'expulsion et le bannissement se font en jeu, par un admin connecté.
