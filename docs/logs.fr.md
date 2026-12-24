# Logs

🇬🇧 [English](logs.md) | 🇫🇷 Français

Affichage en temps réel de la sortie du serveur du jeu et des messages internes de Nexum.

## Source des logs

Trois sources sont fusionnées dans la même vue :

| Préfixe     | Origine                                                  |
| ----------- | -------------------------------------------------------- |
| `[Manager]` | Messages internes de Nexum (démarrage, arrêt, API, etc.) |
| `[ERR]`     | Sortie d'erreur (stderr) du processus serveur            |
| _(aucun)_   | Sortie standard (stdout) du processus serveur            |

Les messages `[Manager]` sont écrits dans la langue de l'application (français ou anglais) au moment où ils sont enregistrés : une session enregistrée avant un changement de langue garde la précédente.

Quand une ligne `[Manager]` signale une erreur, le message se termine par son code entre crochets, par exemple `[NETWORK_ERROR]` : gardez-le en copiant la ligne dans un rapport de bug.

## Couleurs

- **Rouge** : lignes contenant `[ERR]` ou `Error`
- **Orange** : lignes contenant `[WRN]` ou `Warning`
- **Vert** : lignes contenant `[Manager]`
- **Gris** : reste (sortie standard du serveur)

## Lignes techniques masquées

Certains jeux écrivent beaucoup de lignes qui ne servent qu'à leurs développeurs. Pour **Enshrouded**, Nexum les masque à l'écran (liste des threads, description du processeur, logo du démarrage, bloc « Session » répété toutes les 30 secondes, statistiques écrites à l'arrêt), et les messages Steam habituels d'un serveur dédié écrits sur la sortie d'erreur ne sont plus marqués `[ERR]`. Pour **ARK: Survival Ascended**, les lignes de débogage du module de statistiques du jeu sont masquées de la même façon. Pour **Arma Reforger**, ce sont les lignes techniques écrites au chargement (moteur, ressources, scripts compilés, avertissements d'entités), le bloc « Resource leaks » écrit à l'arrêt et les lignes `[RCON]` de la lecture de la liste des joueurs. Le fichier de la session et l'export (**Copier**, **Enregistrer en .txt**) contiennent toujours tout.

## Limitations à connaître

### PalServer.exe est silencieux

**PalServer.exe écrit très peu sur stdout/stderr**. La majorité des logs Palworld sont écrits dans des fichiers internes :

```
{serverPath}/Pal/Saved/Logs/
```

Pour les logs détaillés du serveur (connexions joueurs, erreurs Unreal Engine, etc.), consultez ces fichiers directement.

### Affichage à l'écran

La vue en direct montre **toute** la session en cours, et une session passée s'affiche en entier : la liste ne dessine que les lignes visibles, elle reste fluide même avec des centaines de milliers de lignes. Au-delà de 100 000 lignes en direct (plusieurs heures d'un serveur très bavard), les plus anciennes sortent de l'écran pour ne pas surcharger la mémoire ; elles restent dans le fichier de la session (voir plus bas).

### Serveurs démarrés avant Nexum

Si un serveur tournait déjà à l'ouverture de Nexum (Nexum l'« adopte »), sa sortie n'est pas récupérable : seules les lignes `[Manager]` de Nexum sont affichées et enregistrées pour cette session. Redémarrez le serveur depuis Nexum pour retrouver son log complet.

Exception : **RuneScape: Dragonwilds**. Sa sortie standard ne contient que les avertissements et les erreurs : Nexum lit donc le fichier de log du jeu (`RSDragonwilds/Saved/Logs/RSDragonwilds.log`, sans l'horodatage du moteur). Ça marche aussi pour un serveur adopté : le log reprend là où il en était à l'ouverture de Nexum.

### Ligne « Arrêt refusé »

Si un clic sur **Arrêter** n'arrête rien, la vue affiche une ligne `[Manager]` comme `Arrêt refusé : le serveur n'est pas lancé (statut stopped, PID aucun).` Elle signifie que Nexum ne considère pas ce serveur comme lancé. Copiez-la dans votre rapport de bug.

### Champ « Fichier de log » de Valheim

Dans **Configuration → Avancé** de Valheim, laissez **Fichier de log** vide. S'il est rempli, Valheim écrit sa sortie dans ce fichier au lieu de l'envoyer à Nexum : la page Logs, la console du Dashboard et les sessions enregistrées restent vides.

## Sessions (logs conservés sur le disque)

Chaque démarrage du serveur ouvre une **nouvelle session** : la vue repart de zéro, et tout est aussi écrit dans un fichier qui survit à la fermeture de Nexum. Un redémarrage manuel, le redémarrage planifié et la relance automatique après un crash ouvrent chacun une nouvelle session.

- **Sélecteur de session** (à côté des boutons) : **Session en cours (direct)**, ou n'importe quelle session précédente pour la relire. Les sessions marquées ⚠ **plantée** sont celles où le serveur s'est arrêté seul avec une erreur : c'est le fichier à partager dans un rapport de bug. Si la relance automatique est activée, la session plantée se termine par la ligne qui annonce la relance (ou son abandon).
- **Bouton dossier** : ouvre le dossier des fichiers de log, `%APPDATA%\Nexum\servers\<id du serveur>\logs\`.
- Chaque ligne du fichier commence par l'heure, ex. `[14:32:07]`.
- Nexum garde les **20 dernières sessions** par serveur et supprime les plus anciennes. Un fichier de session est limité à **20 Mo** : une session plus longue (un serveur Dragonwilds bien rempli en écrit autant en 11 h environ) continue dans un nouveau fichier, qui apparaît comme une entrée à part dans la liste des sessions. Une ligne à la fin de l'un et au début de l'autre relie les deux. La place prise sur le disque reste limitée, même pour un serveur bloqué dans une boucle d'erreurs.
- Les fichiers gardent le log brut (IP, identifiants Steam) : ils restent sur votre PC. Les données personnelles ne sont masquées que quand vous utilisez **Copier** ou **Enregistrer en .txt** (voir plus bas).

## Actions

### Auto-scroll

L'affichage défile automatiquement vers le bas quand de nouvelles lignes arrivent. Remontez pour le **mettre en pause** : la vue reste exactement où vous êtes, même si le serveur continue d'écrire. Un bouton **Nouvelles lignes — revenir au direct** apparaît alors ; cliquez dessus (ou redescendez tout en bas) pour reprendre.

### Copier / Enregistrer en .txt

Pour partager le log (Discord, issue GitHub) :

- **Copier** : copie **tout** le log de la session choisie (le fichier complet) dans le presse-papiers, précédé d'une ligne avec votre version de Nexum, le jeu et la date. Collez-le directement : sur Discord, un long texte collé devient automatiquement un fichier `message.txt`.
- **Enregistrer en .txt** : ouvre la fenêtre « Enregistrer sous » de Windows (dossier Documents par défaut). Une fois le fichier enregistré, le bouton **Afficher dans le dossier** ouvre l'Explorateur, prêt à joindre le fichier.

Tout le log est exporté, pas seulement les dernières lignes : quand un serveur s'arrête tout seul, la cause est généralement au **début** du log, les dernières lignes ne montrent que la fermeture.

**Les données personnelles sont masquées automatiquement** dans le log copié ou enregistré (pas dans l'affichage à l'écran) :

| Donnée                                                                                      | Devient                                        |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Adresses IP publiques                                                                       | `[IP]` (le port est conservé, ex. `[IP]:2456`) |
| Identifiants Steam (de chaque joueur déjà connecté)                                         | `[SteamID]`                                    |
| Codes de connexion crossplay Valheim                                                        | `join code [hidden]`                           |
| Mot de passe du serveur (ligne `[Manager] Arguments :`)                                     | `[hidden]`                                     |
| Nom d'utilisateur Windows (chemins, lignes de démarrage)                                    | `[user]`, ex. `C:\Users\[user]\...`            |
| Nom du PC (démarrage de Dragonwilds)                                                        | `[PC]`                                         |
| Mot de passe du monde Dragonwilds, son empreinte et le code de connexion                    | `[hidden]`                                     |
| Identifiants des joueurs Dragonwilds, GUID des mondes, IdentityId des joueurs Arma Reforger | `[ID]`                                         |

Les adresses locales (`127.0.0.1`, `0.0.0.0`, `192.168.x.x`, `10.x.x.x`, `172.16-31.x.x`) sont conservées : elles n'identifient personne et aident à diagnostiquer les problèmes réseau. **Les noms des joueurs sont conservés** : retirez-les vous-même au besoin. Votre nom d'utilisateur Windows est masqué dans les chemins sous `Users` et dans les lignes où Dragonwilds et Valheim l'écrivent, pas partout dans le log. S'il contient un espace et qu'un chemin s'arrête juste après lui, la partie après l'espace reste. Un numéro de version en 4 parties (ex. `1.0.0.0`) peut ressembler à une adresse IP et être masqué aussi, sauf la version du jeu qu'Arma Reforger écrit au démarrage, qui est conservée.

### Effacer

Bouton **Effacer** : vide la vue en direct. Ne supprime **pas** le fichier de la session et n'arrête **pas** la capture des logs futurs. Désactivé quand vous relisez une session précédente.

## Ce qu'on voit typiquement

### Au démarrage

```
[Manager] Démarrage du serveur (PalServer.exe)...
[Manager] Arguments : -port=8211 -players=32
[Manager] Processus démarré.
LogPalNetServer: Server starting on port 8211
LogWorld: Bringing World up for play
```

### En cours de fonctionnement

Très peu de sortie tant qu'il n'y a pas de connexion ou d'erreur.

### À l'arrêt gracieux (avec API)

```
[Manager] Annonce envoyée : Le serveur va redémarrer dans 5 minutes
[Manager] Sauvegarde en cours...
[Manager] Sauvegarde terminée.
[Manager] Arrêt demandé à l'API (attente 0 s).
[Manager] Le serveur s'est arrêté (code 0).
```

### À l'arrêt forcé (sans API)

```
[Manager] API indisponible : L'API REST de Palworld n'a pas répondu en 8 secondes. [PAL_API_TIMEOUT]
[Manager] Arrêt forcé via taskkill...
[Manager] Le serveur s'est arrêté (code 1).
```

## Diagnostic

Pour analyser un crash ou un comportement inattendu :

1. **Logs Nexum** : recherchez `[ERR]` ou `[Manager]` dans la vue. Une ligne comme `[Manager] Le serveur du jeu a planté (0xC0000005, violation d'accès)` veut dire que c'est le jeu lui-même qui a planté, pas Nexum : les lignes juste au-dessus montrent ce qu'il faisait. Si ça se répète, signalez-le à l'éditeur du jeu avec le log de cette session. Pour que Nexum relance le serveur tout seul, voir [Relance après un plantage](installation.fr.md#relance-après-un-plantage).
2. **Logs Palworld** : ouvrez le dernier fichier dans `{serverPath}/Pal/Saved/Logs/`
3. **Event Viewer Windows** : Application → Erreurs liées à `PalServer.exe`

Pour signaler un bug à l'équipe Palworld, joindre les fichiers de `Pal/Saved/Logs/` est plus utile que le log de Nexum.
