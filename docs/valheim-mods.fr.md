# Mods Valheim

🇬🇧 [English](valheim-mods.md) | 🇫🇷 Français

La page **Mods** d'un serveur Valheim permet d'installer, mettre à jour et configurer des mods BepInEx depuis deux registres : [Thunderstore](https://thunderstore.io/c/valheim/) et [Hexium](https://valheim.hexium.gg/).

![Mods](images/mods.png)

## BepInEx

La plupart des mods Valheim nécessitent **BepInEx**. Si Nexum ne le détecte pas dans le dossier du serveur, un bandeau le signale avec un bouton **Installer BepInEx**.

Pendant toute installation (BepInEx, un mod, un profil ou les mods d'un serveur importé), une ligne sous les boutons indique l'étape en cours et la progression du téléchargement, avec la position du mod dans la série (« Mod 3/12 ») quand plusieurs s'installent à la suite.

> Les mods ne sont chargés qu'au démarrage du serveur : redémarrez-le après toute installation, désinstallation ou activation/désactivation.

## Serveur et joueurs

Nexum installe les mods **sur le serveur seulement**. La plupart des mods doivent **aussi être installés par chaque joueur**, avec un gestionnaire de mods sur leur propre PC. La page du mod sur son registre indique s'il est nécessaire côté client, côté serveur ou les deux. Un mod installé seulement sur le serveur semblera généralement ne rien faire. Nexum affiche ce rappel sur la page Mods ; une fois la règle connue, **Masquer le rappel** le réduit à un lien d'une ligne (choix mémorisé).

Astuce : pour que le serveur et les joueurs aient les mêmes mods, [partagez le modpack du serveur](#partager-le-modpack-avec-vos-joueurs) ou importez un profil existant (voir plus bas).

## Onglet Installés

Liste des mods présents dans `BepInEx/plugins/`, avec pour chacun :

- un badge indiquant sa source : **Thunderstore** (bleu), **Hexium** (violet), ou **Manuel** (gris) pour un mod copié à la main hors de Nexum ;
- un interrupteur **Activé / Désactivé** (le mod est réellement déplacé hors de `plugins/` quand il est désactivé) ;
- **Désinstaller**, et un lien vers la page du mod sur son registre.

La ligne sous le nom indique la date d'installation et la date de publication de la version installée sur son registre (« Version publiée sur Thunderstore : … »).

La **barre de recherche** en haut filtre la liste par nom de mod ou par auteur, avec le nombre de mods affichés à côté. Les espaces, tirets et majuscules sont ignorés : `azu auto` trouve `Azumatt-AzuAutoStore`.

Le menu **Trier par** à côté change l'ordre de la liste : nom (par défaut), mises à jour disponibles d'abord (puis les mods dépréciés), installés récemment, version publiée récemment ou auteur. Votre choix est mémorisé.

### Mises à jour

**Vérifier les mises à jour** compare chaque mod à la dernière version publiée. Un badge « vX.Y dispo » apparaît quand une mise à jour existe, et **Tout mettre à jour** les installe d'un coup.

Chaque mod installé est vérifié directement auprès de son registre : une mise à jour publiée il y a quelques minutes apparaît déjà. L'onglet **Parcourir**, lui, utilise la liste complète du registre, qui peut avoir jusqu'à une heure de retard : une version toute neuve peut n'y apparaître que plus tard. Installez le mod, puis utilisez **Vérifier les mises à jour**.

> **Des joueurs sont refusés avec « version mismatch » ou « mod not installed » ?** Les mods qui vérifient les versions (Jötunn et les mods qui l'utilisent, ServerSync…) exigent **exactement les mêmes versions** sur le serveur et chez chaque joueur. Mettez à jour les mods du serveur, puis donnez à vos joueurs un nouveau code **Partager le modpack** pour qu'ils aient les mêmes versions.

Nexum vérifie aussi automatiquement **à chaque démarrage du serveur** : si des mods actifs ont une mise à jour ou sont dépréciés, c'est écrit dans les logs du serveur et une notification propose d'ouvrir la page Mods. Mettez les mods à jour serveur arrêté.

Avant **Mettre à jour** ou **Tout mettre à jour**, Nexum sauvegarde le monde (une seule sauvegarde pour toute la série), sauf si l'option est désactivée dans la page Sauvegardes : voir [Sauvegardes](backups.fr.md#sauvegarde-avant-chaque-mise-à-jour). Si une mise à jour de mod casse le monde, restaurez cette sauvegarde et réinstallez l'ancienne version du mod.

Si la nouvelle version se trouve sur l'**autre** registre (un auteur qui a quitté Thunderstore pour Hexium, par exemple), le badge l'indique (« dispo sur Hexium ») et le bouton précise le changement de source avant l'installation.

### Mods dépréciés

Un badge rouge **Déprécié** signale un mod que son auteur a marqué comme déprécié sur son registre : il n'est plus maintenu et peut cesser de fonctionner après une mise à jour du jeu. Survolez le badge pour le détail — si une version maintenue existe sur l'autre registre, l'infobulle le dit et il suffit d'utiliser la mise à jour proposée.

Les mods installés manuellement ne sont pas concernés : sans registre connu, Nexum ne peut vérifier ni leur statut ni leurs mises à jour.

## Onglet Parcourir

- Choisissez le registre (**Thunderstore** ou **Hexium**) : les deux listes sont indépendantes. Changer de registre relance la recherche en cours sur l'autre.
- Onglets **Tendances**, **Nouveaux**, **Mis à jour**, ou recherche libre. Les résultats sont triés par pertinence : nom identique d'abord, puis noms qui commencent par votre recherche ou la contiennent, puis auteur et description (les espaces et tirets sont ignorés : `azu auto` trouve AzuAutoStore). Les mods dépréciés n'apparaissent que dans la recherche, avec le badge **Déprécié**, après les mods maintenus aussi pertinents.
- Chaque onglet affiche 20 mods, une recherche 50 résultats. **Charger plus**, sous la liste, ajoute les suivants ; le compteur à côté indique combien sont affichés sur le total (« 40 sur 8 896 »).
- Chaque mod affiche la date de sa **dernière mise à jour** à côté de l'auteur. Elle passe en **orange** avec un ⚠ quand le mod n'a pas été mis à jour depuis plus d'un an : il ne fonctionne peut-être plus avec la version actuelle de Valheim, consultez les commentaires sur sa page avant de l'installer. (La page d'un registre peut aussi afficher la date de _première_ publication du mod ; Nexum affiche la dernière mise à jour.)
- Installez la dernière version en un clic, ou choisissez une version précise via **Versions**.
- Si le mod a des dépendances non installées, Nexum propose de les installer (**Tout installer**), y compris quand elles viennent de l'autre registre.

### Installer via un code ou un profil

- **Installer via un code** : collez un code `Auteur-NomDuMod-Version` et choisissez son registre (le même code peut exister sur les deux).
- **Importer un profil** : collez un code de profil exporté depuis r2modman, Gale, Thunderstore ou Hexium, ou importez un fichier `.r2z`. Les profils qui mélangent des mods Thunderstore et Hexium sont supportés.

Dans une fenêtre étroite, **Importer un profil**, **Partager le modpack** et les boutons des dossiers des mods et de leur config sont dans le menu **⋯**, au bout de la rangée de boutons.

### Partager le modpack avec vos joueurs

**Partager le modpack** crée un code de profil avec tous les mods **actifs** du serveur (plus BepInEx). Donnez-le à vos joueurs : dans **[Gale](https://github.com/Kesomannen/gale)** ou **r2modman**, importez un profil depuis un code et collez-le. Ils ont exactement les mêmes mods et les mêmes versions que le serveur.

- Si le serveur utilise des mods **Hexium**, les joueurs doivent utiliser **Gale** (ou le [gestionnaire de mods Hexium](https://hexium.gg/mod-manager)) : r2modman ne connaît que Thunderstore.
- Les mods installés à la main (hors de Nexum) n'ont pas de code de registre et ne sont pas inclus : les joueurs doivent les installer eux-mêmes.
- Les mods en version préliminaire (comme `1.2.0-beta.1`) ne sont pas inclus non plus, car un code de profil ne peut pas contenir ces versions : Nexum indique combien ont été laissés de côté.
- Le code est conservé par Thunderstore et peut expirer après un certain temps : il suffit d'en créer un nouveau.
- Seule la liste des mods et de leurs versions est envoyée, avec le nom du serveur comme nom de profil. Aucun fichier de config, monde ou donnée personnelle.

## Onglet Configs

Liste les fichiers `.cfg` générés par les mods dans `BepInEx/config/` (un mod crée son fichier au premier lancement du serveur).

- Le champ de recherche de la liste cherche un nom de fichier **et** les paramètres de tous les fichiers (nom, description ou section). Chaque fichier trouvé affiche ses premiers paramètres trouvés (`Section › Paramètre`), puis le nombre de paramètres en plus.
- Cliquez sur un fichier (ou sur **Éditer**) pour l'ouvrir. S'il a été trouvé grâce à ses paramètres, l'éditeur s'ouvre avec la même recherche déjà appliquée : vous arrivez directement dessus.
- L'éditeur affiche chaque paramètre avec le bon type de champ (case à cocher, liste, nombre borné…) d'après les commentaires générés par BepInEx, et sa valeur par défaut.
- Le champ de recherche de l'éditeur filtre les paramètres de ce fichier par nom, description ou section.
- Seules les lignes de valeur modifiées sont réécrites : le reste du fichier (commentaires, ordre) est conservé.
- Si vous fermez un fichier modifié sans l'avoir enregistré, Nexum demande confirmation : **Continuer l'édition**, **Quitter sans enregistrer** ou **Enregistrer**. Quitter la page ou changer de serveur avec le fichier encore ouvert pose la même question, sans **Enregistrer**.

> Comme pour les mods, les changements de config ne sont pris en compte qu'au redémarrage du serveur.
