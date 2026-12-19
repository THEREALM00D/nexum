# Politique de signature et confidentialité

🇬🇧 [English](code-signing.md) | 🇫🇷 Français

## Politique de signature de code

> **État :** les exécutables Windows **ne sont pas signés** pour l'instant, Windows SmartScreen peut donc afficher un avertissement. Chaque release indique l'empreinte SHA256 de ses fichiers et leurs liens d'analyse VirusTotal pour vérifier votre téléchargement. La signature de code est prévue ; cette page sera mise à jour quand elle sera en place.

Quand la signature sera activée, elle suivra ces règles :

- Seuls les exécutables compilés par les workflows GitHub Actions de ce dépôt (`.github/workflows/release.yml` pour les versions stables, `.github/workflows/beta.yml` pour les versions bêta), à partir de son code source, sont signés.
- Chaque release sera approuvée manuellement avant d'être signée.
- Les exécutables signés porteront le nom du produit (Nexum) et sa version dans leurs métadonnées.

### Rôles de l'équipe

| Rôle                        | Membres                                       |
| --------------------------- | --------------------------------------------- |
| Contributeurs et relecteurs | [THEREALM00D](https://github.com/THEREALM00D) |
| Approbateurs                | [THEREALM00D](https://github.com/THEREALM00D) |

Tous les comptes utilisent l'authentification à deux facteurs sur GitHub.

## Confidentialité

Nexum n'a **ni télémétrie, ni statistiques d'usage, ni compte**. Il ne collecte et n'envoie aucune donnée personnelle.

Il se connecte uniquement aux services suivants, pour la fonctionnalité indiquée :

| Service                                                                           | Quand                                                                                                                                                                                                                                              | Pourquoi                                                                                                                                                                                                                                                          |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub (`github.com`)                                                             | Au démarrage, et quand vous cliquez sur « Vérifier les mises à jour »                                                                                                                                                                              | Vérifier s'il existe une nouvelle version de Nexum. Le téléchargement et l'installation restent toujours votre choix.                                                                                                                                             |
| Steam (`steamcdn-a.akamaihd.net` et serveurs Steam, via SteamCMD)                 | Quand vous installez ou mettez à jour SteamCMD ou un serveur de jeu, au démarrage d'un serveur et, si la page Planification le demande, toutes les quelques heures pendant qu'il tourne (vérifier si une mise à jour du jeu existe)                | Télécharger SteamCMD et les fichiers du serveur dédié.                                                                                                                                                                                                            |
| Thunderstore (`thunderstore.io`) et Hexium (`hexium.gg`)                          | Quand vous ouvrez la page Mods Valheim, parcourez, installez ou mettez à jour des mods (y compris la réinstallation des mods d'un serveur importé d'un autre PC), et au démarrage d'un serveur Valheim avec des mods (vérifier leurs mises à jour) | Lister, télécharger et vérifier les mods, et afficher leurs icônes.                                                                                                                                                                                               |
| Thunderstore (`thunderstore.io`)                                                  | Seulement quand vous cliquez sur **Partager le modpack** dans la page Mods Valheim                                                                                                                                                                 | Envoyer la liste des mods actifs du serveur et leurs versions (avec le nom du serveur comme nom de profil) pour obtenir un code de profil pour Gale / r2modman. Rien d'autre n'est envoyé.                                                                        |
| CurseForge (`api.curseforge.com`, `forgecdn.net`)                                 | Quand vous ouvrez la page Mods d'ARK, y ajoutez un mod ou utilisez son onglet **Parcourir CurseForge**                                                                                                                                             | Afficher le nom et le logo des mods de la liste, vérifier qu'un ID de mod ajouté existe et rechercher des mods. Seuls les ID des mods, ou le texte cherché, le tri et la catégorie, sont envoyés.                                                                 |
| Workshop d'Arma Reforger (`reforger.armaplatform.com`, `ar-gcp-cdn.bistudio.com`) | Quand vous ouvrez la page Mods d'Arma Reforger (et quand le statut du serveur change pendant qu'elle est ouverte), y ajoutez un mod ou épinglez une version, ou utilisez son onglet **Parcourir le Workshop**                                      | Afficher le nom, l'image, les versions, les dépendances et les scénarios des mods de la liste, vérifier qu'un mod ajouté ou une version épinglée existe et rechercher des mods. Seuls les ID des mods, ou le texte cherché, le tri et la catégorie, sont envoyés. |
| ipify (`api.ipify.org`)                                                           | Seulement quand vous cliquez sur **Afficher mon IP publique** dans le Dashboard                                                                                                                                                                    | Obtenir votre adresse IP publique pour la partager avec vos amis. ipify voit votre adresse IP, comme pour toute requête web ; rien d'autre n'est envoyé.                                                                                                          |

Les connexions vers `127.0.0.1` (l'API REST de Palworld, le plugin Odin-Eye, le RCON d'ARK et d'Arma Reforger) restent sur votre ordinateur.

Les serveurs de jeu lancés par Nexum sont des programmes distincts : leur propre trafic réseau relève de l'éditeur de chaque jeu. Par exemple, un serveur ARK télécharge lui-même ses mods CurseForge au démarrage, et un serveur Arma Reforger ses mods du Workshop.
