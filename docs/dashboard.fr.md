# Dashboard

🇬🇧 [English](dashboard.md) | 🇫🇷 Français

Vue principale de Nexum — statut du serveur, statistiques, contrôles et moyen de le rejoindre. Palworld affiche en plus les informations du serveur et les joueurs connectés, lus via son API REST.

## Statut du serveur

La carte du haut indique le nom du serveur, son jeu et son dossier, avec son statut à côté des actions (et depuis quand il est en ligne) :

| Statut           | Couleur | Description                                      |
| ---------------- | ------- | ------------------------------------------------ |
| **En ligne**     | Vert    | Le serveur est démarré et accepte les connexions |
| **Démarrage...** | Orange  | Le processus est en cours de lancement           |
| **Arrêt...**     | Orange  | Arrêt en cours                                   |
| **Arrêté**       | Gris    | Le serveur n'est pas en cours d'exécution        |
| **Planté**       | Rouge   | Le processus s'est arrêté avec une erreur        |

## Contrôles

Seules les actions possibles selon le statut sont affichées :

- **Démarrer** (arrêté ou planté) : lance le serveur du jeu. Après un plantage, **Voir les logs** ouvre la page Logs pour comprendre ce qui s'est passé.
- **Redémarrer** (en ligne) : arrête puis relance
- **Arrêter** (en ligne ou au démarrage) : arrête le serveur aussi proprement que le jeu le permet, puis force l'arrêt via `taskkill` si nécessaire

| Jeu                    | Comment le serveur s'arrête                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Palworld               | API REST : annonce, sauvegarde, arrêt                                                                               |
| Valheim                | CTRL+Pause : le jeu sauvegarde le monde avant de se fermer                                                          |
| Enshrouded             | CTRL+Pause : le jeu sauvegarde le monde avant de se fermer                                                          |
| Arma Reforger          | CTRL+Pause : le jeu sauvegarde la partie avant de se fermer                                                         |
| ARK: Survival Ascended | RCON : annonce, sauvegarde, `DoExit` (le jeu sauvegarde à nouveau le monde avant de se fermer)                      |
| Astroneer              | Arrêt immédiat par `taskkill`                                                                                       |
| RuneScape: Dragonwilds | Arrêt immédiat par `taskkill` : le jeu n'a pas d'arrêt propre sous Windows, mais il sauvegarde toutes les 5 minutes |

> Sur Palworld, l'arrêt propre n'est possible que si **API REST** est activée dans la configuration. Sinon, le serveur est tué brutalement et les modifications récentes peuvent être perdues.

### Plus d'actions (⋯)

Quand le serveur tourne (ou démarre, ou s'arrête), le bouton **⋯** après **Arrêter** propose :

- **Sauvegarder le monde maintenant** : ARK avec RCON (`SaveWorld`), Palworld avec l'API REST. Une ligne dans les logs le confirme.
- **Envoyer un message aux joueurs** : affiché dans le chat du jeu (ARK avec RCON, Palworld avec l'API REST). ARK n'affiche pas les accents : Nexum les retire et montre le texte envoyé. La fenêtre donne aussi le nombre de joueurs connectés.
- **Tuer le processus** : arrête le serveur tout de suite avec `taskkill`, sans prévenir les joueurs ni sauvegarder ; tout ce qui s'est passé depuis la dernière sauvegarde du jeu est perdu. À utiliser seulement quand **Arrêter** ne répond plus. Une confirmation est demandée avant. Un serveur tué n'est pas compté comme un plantage : il n'est pas relancé, même avec **Relancer automatiquement après un plantage**. Un redémarrage déjà en cours (bouton, planification, tous les serveurs) continue : Tuer ne fait que débloquer son arrêt.

Quand le jeu n'a pas de commande pour cela, ou que RCON / l'API REST est désactivé, l'entrée est grisée et dit pourquoi.

### Avertissement de surveillance

Quand Nexum a redémarré le serveur de lui-même à cause d'une [option de surveillance](servers.fr.md#surveillance-dialogues-ajouter-et-modifier) (démarrage pas fini, RAM au-dessus de la limite), un avertissement sous l'en-tête dit ce qui s'est passé et à quelle heure, avec **Voir les logs**. Il reste jusqu'à ce que vous le masquiez, ou jusqu'à la fermeture de Nexum.

## Statistiques

Données en temps réel, rafraîchies toutes les 2 secondes. Le serveur d'abord :

- **Joueurs connectés** (Palworld, Valheim, ARK: Survival Ascended et Arma Reforger, quand Nexum peut lire ce nombre)
- **RAM du serveur** : mémoire utilisée par le serveur du jeu (quand il tourne)
- **En ligne depuis** : temps écoulé depuis le démarrage du serveur du jeu, avec le prochain redémarrage planifié s'il y en a un

Un bandeau en dessous indique l'état du PC :

- **CPU** : utilisation du processeur en %
- **RAM** : utilisation mémoire en % et en Go
- **Allumé depuis** : temps écoulé depuis le démarrage de la machine

Les barres restent neutres, puis passent en orange au-delà de 65 % et en rouge au-delà de 85 %.

## Graphe de la RAM du serveur

Sous les statistiques, un graphe montre la RAM du serveur depuis son démarrage, sur le Dashboard de tous les jeux. Il sert à repérer une fuite de mémoire, à voir ce que coûtent les joueurs ou les mods, ou à choisir une [limite de RAM](servers.fr.md#surveillance-dialogues-ajouter-et-modifier).

- Une mesure par minute, même fenêtre cachée ou autre serveur sélectionné. Le premier point apparaît dans la minute qui suit le démarrage.
- Le **Pic** et la **Moyenne** de la session sont affichés au-dessus du graphe. Survolez-le pour lire l'heure et la RAM.
- Si une limite de RAM est réglée, elle apparaît en ligne orange pointillée.
- Quand Nexum redémarre le serveur de lui-même (limite de RAM, plantage, démarrage bloqué, planification, mise à jour du jeu), la courbe continue, avec un trait pointillé qui en donne la raison. Démarrer ou redémarrer le serveur vous-même commence un nouveau graphe.
- Une fois le serveur arrêté, la dernière session reste affichée en gris.

Le graphe couvre 7 jours au maximum et n'est pas enregistré : il repart de zéro quand Nexum est fermé. Pour un serveur qui tournait déjà à l'ouverture de Nexum, il commence à ce moment-là.

## Rejoindre le serveur

La carte **Rejoindre le serveur** (tous les jeux) donne l'adresse à partager avec vos amis une fois le serveur en ligne, chacune avec un bouton Copier :

- **Depuis Internet** : cliquez sur **Afficher mon IP publique** pour obtenir l'adresse à donner aux amis hors de votre réseau. Nexum la demande au service ipify.org, **seulement quand vous cliquez**.
- **Même réseau** : l'adresse locale de ce PC et le port du jeu (ex. `192.168.1.30:2456`), pour les joueurs sur le même Wi-Fi / la même box.
- **Code de connexion crossplay** (Valheim avec Crossplay activé) : le code lu dans les logs du serveur, une fois celui-ci démarré.

La note en dessous rappelle les ports UDP à rediriger sur votre box (ex. `2456-2458` pour Valheim) et vers quel PC. La plupart des box ne permettent pas de rejoindre sa propre IP publique depuis chez soi : faites tester un ami à l'extérieur.

## Derniers logs

La carte **Derniers logs**, à côté de **Rejoindre le serveur**, affiche les 5 dernières lignes de la session en cours, avec les mêmes couleurs que la page Logs. **Tout voir** ouvre la [page Logs](logs.fr.md).

## Informations du serveur (Palworld)

Affichées uniquement quand le serveur est **En ligne** et que l'API REST est accessible :

- Nom du serveur
- Version Palworld
- Description
- World GUID (identifiant unique du monde)
- Joueurs en ligne (actuels / max)
- Jour en jeu (compteur in-game)
- FPS serveur
- Nombre de camps de base

Les données sont rafraîchies toutes les 10 secondes.

## Joueurs connectés (Palworld)

Liste en temps réel des joueurs avec :

- **Nom** et **niveau**
- **Ping** (latence en ms)
- **Bouton Expulser** (icône orange) : déconnecte le joueur sans le bannir
- **Bouton Bannir** (icône rouge) : déconnecte et empêche toute reconnexion

### Débannir un joueur

En bas du panel des joueurs :

- Entrez le **User ID** (Steam ID) du joueur banni
- Cliquez sur **Débannir**

> Le User ID est visible dans les logs ou via la liste des bans Palworld (`Pal/Saved/SaveGames/{GUID}/banlist.txt`).

Valheim affiche à la place un compteur de joueurs, voir [Suivi des joueurs Valheim](valheim-players.fr.md). ARK: Survival Ascended et [Arma Reforger](arma-reforger.fr.md#joueurs) ont la page Joueurs quand RCON est activé. Astroneer, Dragonwilds et Enshrouded n'ont pas de liste de joueurs dans Nexum.

## Limitations (Palworld)

- Les fonctions de gestion des joueurs nécessitent l'**API REST activée**
- Si l'API n'est pas accessible (REST désactivé, mauvais mot de passe, etc.), aucune information n'est affichée — vérifiez la configuration
