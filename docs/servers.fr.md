# Serveurs

🇬🇧 [English](servers.md) | 🇫🇷 Français

La page **Serveurs** liste tous les serveurs dédiés gérés par Nexum, quel que soit le jeu. Cliquez sur un serveur pour en faire le serveur actif : les pages de la barre latérale (Dashboard, Configuration, Logs…) affichent alors ce serveur.

## Un serveur

Chaque ligne a un bouton **Démarrer** / **Arrêter**, un bouton **Redémarrer** et un menu **⋯** :

- **Modifier** : nom, couleur, démarrage automatique avec Nexum, relance après un plantage, les options de surveillance et les réglages du processeur ci-dessous.
- **Ouvrir le dossier**.
- **Exporter pour un autre PC** (serveur arrêté) : voir [Changer de PC](moving.fr.md).
- **Supprimer** : retire le serveur de Nexum ; les fichiers du jeu restent sur le disque.

L'en-tête propose **Importer un serveur** (un fichier exporté depuis un autre PC), **Assistant de démarrage** et **Ajouter un serveur** (un nouveau serveur ou un dossier déjà installé).

### Surveillance (dialogues Ajouter et Modifier)

- **Relancer si le démarrage n'est pas fini** (ARK: Survival Ascended, Enshrouded et Arma Reforger seulement, les jeux qui écrivent une ligne « prêt » dans leur log : `advertising for join` pour ARK, `HostOnline` pour Enshrouded, `Entered online game state` pour Arma Reforger) : si la ligne n'apparaît pas après le nombre de minutes choisi (20 par défaut : le premier démarrage d'ARK avec de nouveaux mods, ou après une mise à jour, est plus long), Nexum tue le serveur et le redémarre 10 secondes plus tard. Ces relances comptent avec les relances après un plantage : au-delà de 3 en 30 minutes, Nexum laisse le serveur arrêté.
- **Redémarrer quand la RAM dépasse** (tous les jeux) : quand la RAM du serveur reste au-dessus de la limite pendant 5 minutes d'affilée (vérifiée une fois par minute), Nexum le redémarre, en prévenant les joueurs avec les annonces de sa page **Planification** quand le jeu le permet (API REST, RCON). Sinon, il redémarre tout de suite. Si **Mettre à jour le jeu au moment du redémarrage** est coché dans la Planification, la mise à jour est installée aussi. La limite proposée vaut deux fois la RAM conseillée du jeu (24 Go pour ARK, qui en utilise ~10 au repos) : une limite sous sa consommation normale le redémarrerait en boucle. Le [graphe de la RAM](dashboard.fr.md#graphe-de-la-ram-du-serveur) du Dashboard montre le pic et la moyenne du serveur. Après 3 redémarrages pour la RAM en 6 heures, Nexum ne le redémarre plus pour la RAM pendant quelques heures (fuite de mémoire, mod) : cherchez la cause ou relevez la limite.

À chaque fois, une ligne va dans les logs du serveur et un avertissement s'affiche sous l'en-tête du Dashboard (avec **Voir les logs**) jusqu'à ce que vous le masquiez. Une notification Windows apparaît si la fenêtre de Nexum n'est pas au premier plan. L'avertissement est gardé jusqu'à la fermeture de Nexum.

### Processeur (Avancé)

En bas des dialogues Ajouter et Modifier, la section repliée **Avancé · Processeur** sert quand le serveur tourne sur le PC où vous jouez :

- **Priorité du processeur** : Basse, Sous la normale, Normale (par défaut), Au-dessus de la normale, Haute. **Sous la normale** laisse passer le jeu du même PC en premier quand le processeur est chargé. **Haute** est déconseillée (elle prend le processeur à Windows et à vos jeux), et **Basse** peut figer le serveur quand le jeu occupe le processeur.
- **Cœurs utilisés** : **Tous** (par défaut) ou un bouton par cœur logique de ce PC (64 au plus) ; au moins un reste coché. Les cœurs laissés libres vont à Windows et à vos jeux.

Appliqué au prochain démarrage du serveur (bouton, démarrage automatique, redémarrages) et quand Nexum reprend un serveur déjà lancé, au processus du serveur et à celui qu'il lance (Palworld, Astroneer et RuneScape: Dragonwilds font tourner le vrai serveur dans un processus enfant). Une ligne dans les logs du serveur dit ce qui a été appliqué. Un serveur repris en cours de route est remis en Normale sur tous les cœurs quand ses réglages sont revenus aux valeurs par défaut. Un serveur lancé en administrateur, ou par un autre utilisateur de Windows, ne peut pas être modifié : les logs le disent et le serveur démarre quand même.

**Changer de PC** garde la priorité mais pas les cœurs (l'autre PC n'a pas les mêmes).

## Filtrer et masquer des serveurs

Avec des serveurs de plusieurs jeux, les puces au-dessus de la liste ne gardent que les jeux choisis : **Tous les jeux**, ou un ou plusieurs jeux, chacun avec son nombre de serveurs. Seuls les jeux qui ont au moins un serveur sont proposés. Le filtre est mémorisé sur ce PC et s'applique aussi au sélecteur de serveur en haut de la barre latérale.

Pour alléger sans supprimer, **⋯ → Masquer** un serveur : il sort du sélecteur de la barre latérale, et reste dans la liste **Serveurs**, grisé, avec la mention **Masqué**. **⋯ → Afficher** le remet.

Filtrer et masquer ne changent que l'affichage. Un serveur masqué ou filtré continue de tourner, et garde son démarrage automatique, ses redémarrages planifiés, ses sauvegardes et ses vérifications de mise à jour.

- Le **serveur actif** reste toujours dans le sélecteur, même masqué ou filtré.
- Le sélecteur permet de retirer le filtre, et ouvre cette page pour les serveurs masqués.
- **Icône de la zone de notification** : un serveur masqué n'y apparaît que pendant qu'il tourne (ou démarre ou s'arrête), pour pouvoir l'arrêter sans ouvrir Nexum. Le filtre par jeu ne s'y applique pas.

## Tous les serveurs

Le menu **Tous les serveurs ▾** agit sur tous les serveurs d'un coup, ou sur ceux du filtre par jeu (le bouton devient **Serveurs ARK** ou **Serveurs affichés**). Les serveurs masqués sont laissés de côté (sauf cochés, voir plus bas) : quand certains sont concernés, une confirmation permet de les inclure. Le nombre à droite de chaque entrée dit combien de serveurs sont concernés ; une entrée sans serveur est grisée.

Pour agir sur quelques serveurs seulement, cochez-les dans la liste. La case de l'en-tête coche tous les serveurs affichés sauf les masqués (un serveur masqué se coche à la main), ou décoche tout. Le bouton devient **3 sélectionnés ▾** et le menu n'agit que sur eux, serveurs masqués cochés compris, sans confirmation pour les inclure ; ses entrées deviennent **Démarrer**, **Arrêter**… Sans case cochée, il agit comme avant. La sélection reste après une action ; changer le filtre par jeu la vide.

| Entrée                                        | Serveurs concernés   | Ce qu'elle fait                                                                                         |
| --------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------- |
| **Démarrer tous les serveurs**                | arrêtés (ou plantés) | Les démarre, à 5 secondes d'intervalle                                                                  |
| **Redémarrer les serveurs en ligne**          | en ligne             | Arrête puis démarre chacun                                                                              |
| **Arrêter tous les serveurs**                 | en ligne             | Les arrête, en sauvegardant le monde quand le jeu le permet                                             |
| **Mettre à jour les serveurs arrêtés**        | arrêtés (ou plantés) | Interroge Steam, puis sauvegarde le monde et met à jour avec SteamCMD ; ils restent arrêtés             |
| **Arrêter, mettre à jour et redémarrer tout** | en ligne et arrêtés  | Serveurs en ligne : arrêt, mise à jour s'il y en a une, démarrage. Serveurs arrêtés : mise à jour seule |

Les serveurs sont traités **l'un après l'autre**, chacun avec ses propres réglages : la [sauvegarde avant chaque mise à jour](backups.fr.md#sauvegarde-avant-chaque-mise-à-jour) et l'annonce aux joueurs de sa page [Planification](scheduling.fr.md). L'échec d'un serveur n'arrête pas les autres.

La mise à jour est sautée (la ligne dit pourquoi) pour un serveur installé via la **bibliothèque Steam** (c'est Steam qui le met à jour), quand SteamCMD n'est pas installé, ou quand Steam ne répond pas. Si la sauvegarde ou la mise à jour échoue, le serveur reste arrêté.

### Joueurs connectés

Avant d'arrêter ou de redémarrer des serveurs, Nexum regarde qui est connecté. S'il y a au moins un joueur, une confirmation liste chaque serveur en ligne avec ses joueurs (« joueurs inconnus » pour un jeu où Nexum ne sait pas les compter : Enshrouded, Astroneer, RuneScape: Dragonwilds, Valheim sans [Odin-Eye](valheim-players.fr.md), Palworld sans l'API REST, ARK et Arma Reforger sans RCON).

**Prévenir les joueurs avant l'arrêt** (coché par défaut) : chaque serveur qui sait parler à ses joueurs (Palworld avec l'API REST, ARK avec RCON) envoie les annonces de sa page **Planification** **en même temps**, 30, 15… 1 minutes avant par défaut. Puis les serveurs sont arrêtés un par un, chacun avec sa dernière annonce juste avant. Les autres jeux s'arrêtent sans prévenir.

Quand personne n'est connecté, il n'y a ni confirmation ni annonce. Si des serveurs masqués sont concernés, la confirmation s'ouvre quand même pour proposer de les inclure, sans annonce si personne n'est connecté.

### Avancée

Une fenêtre affiche une ligne par serveur : en attente, en cours (étape en cours, avec le pourcentage de SteamCMD pendant une mise à jour), terminé, ou en échec avec **Voir les logs** (le serveur devient le serveur actif et la page Logs s'ouvre).

- **Fermer** : l'action continue. Une barre au-dessus de la liste en donne l'avancée, puis le bilan une fois terminée (elle reste jusqu'à **Masquer**, pour qu'un échec ne passe pas inaperçu) ; **Voir le détail** rouvre la fenêtre.
- **Arrêter après _nom_** : le serveur en cours se termine, les suivants sont passés. Pendant les annonces, le bouton devient **Annuler les annonces et l'action** : les comptes à rebours s'arrêtent aussitôt et aucun serveur n'est arrêté.
- Le menu **Tous les serveurs** reste grisé jusqu'à la fin de l'action. Un serveur occupé par un redémarrage planifié est passé.

Les logs de chaque serveur disent quelle action l'a traité (« Action sur tous les serveurs : … »), avec le compte rendu de la mise à jour ou la cause d'un échec, dans une courte session à part quand le serveur reste arrêté.

Quitter Nexum pendant une action : plus aucun serveur n'est démarré ni relancé. Si une mise à jour est en cours, Nexum demande s'il faut l'attendre (quitter interromprait SteamCMD).
