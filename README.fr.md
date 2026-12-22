<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/nexum-logo-dark-bg-1200.png">
    <img src="docs/images/nexum-logo-light-bg-1200.png" alt="Nexum" width="360">
  </picture>
</h1>

🇬🇧 [English](README.md) | 🇫🇷 Français

Application Windows gratuite et open source pour héberger des serveurs dédiés **Valheim**, **Palworld**, **Astroneer**, **RuneScape: Dragonwilds**, **Enshrouded**, **ARK: Survival Ascended** et **Arma Reforger** sans ligne de commande, avec **gestion intégrée des mods Valheim** (Thunderstore + Hexium).

![Plateforme](https://img.shields.io/badge/platform-Windows-blue)
![Licence](https://img.shields.io/badge/license-GPL--3.0-blue)
[![Discord](https://img.shields.io/badge/Discord-join-5865F2?logo=discord&logoColor=white)](https://discord.gg/DbJ3WkK5QU)

<p align="center">
  <img src="docs/images/demo.gif" alt="Démo de Nexum : serveurs Valheim, Palworld, Astroneer, RuneScape: Dragonwilds et Enshrouded lancés côte à côte, puis le tableau de bord de chaque jeu" width="960">
</p>

## Fonctionnalités

- **Plusieurs serveurs, plusieurs jeux** : Palworld, Valheim, Astroneer, RuneScape: Dragonwilds, Enshrouded, ARK: Survival Ascended et Arma Reforger depuis une seule app, sans ligne de commande, avec détection des conflits de ports avant le démarrage
- **Installation automatique** de SteamCMD et du serveur, ou **import d'un serveur déjà installé** (jeu et mondes détectés automatiquement)
- **Démarrage / arrêt / redémarrage** avec arrêt propre (API REST Palworld, RCON ARK, CTRL+Pause Valheim, Enshrouded et Arma Reforger) pour ne pas corrompre les sauvegardes, et relance automatique après un plantage
- **Surveillance en temps réel** : CPU, RAM, uptime, joueurs en ligne, console du serveur
- **Éditeur de configuration** visuel pour chaque jeu (presets de difficulté Palworld, modificateurs de monde Valheim, tous les réglages et listes Game.ini d'ARK: Survival Ascended)
- **Mods Valheim** : parcourir, installer et mettre à jour depuis **Thunderstore et Hexium**, dépendances automatiques, import de profils r2modman/Gale, éditeur de configs BepInEx, mods dépréciés signalés
- **Mods ARK: Survival Ascended** : recherche CurseForge dans l'app ou ajout par ID de projet, ordre de chargement, activation ; le serveur les télécharge et les met à jour lui-même, cartes moddées prises en charge
- **Mods Arma Reforger** : recherche dans le Workshop depuis l'app ou ajout par ID ou lien, dépendances affichées, versions épinglées, activation, scénarios des mods dans la liste des scénarios, réglages des mods (ACE, WCS…) et fichiers de réglages que les mods créent ; le serveur les télécharge et les met à jour lui-même
- **Suivi des joueurs** : historique, temps de jeu, sessions (Palworld natif, Valheim via Odin-Eye, ARK et Arma Reforger par RCON) ; kick / ban / unban sur Palworld
- **Firewall Windows** : règles créées automatiquement + règles personnalisées
- **Sauvegardes** automatiques planifiées avec rotation
- **Redémarrage planifié** quotidien avec annonce en jeu et sauvegarde
- **Mise à jour de l'app intégrée**
- **Interface bilingue** français / anglais

## Captures d'écran

<table>
  <tr>
    <td><img src="docs/images/dashboard.png" alt="Dashboard" width="420"/><br/><sub>Dashboard</sub></td>
    <td><img src="docs/images/mods.png" alt="Mods" width="420"/><br/><sub>Mods (Thunderstore & Hexium)</sub></td>
  </tr>
  <tr>
    <td><img src="docs/images/configuration.png" alt="Configuration du serveur" width="420"/><br/><sub>Configuration du serveur</sub></td>
    <td><img src="docs/images/network.png" alt="Règles de pare-feu" width="420"/><br/><sub>Règles de pare-feu</sub></td>
  </tr>
  <tr>
    <td><img src="docs/images/players.png" alt="Historique des joueurs" width="420"/><br/><sub>Historique des joueurs</sub></td>
    <td><img src="docs/images/backups.png" alt="Sauvegardes" width="420"/><br/><sub>Sauvegardes</sub></td>
  </tr>
  <tr>
    <td><img src="docs/images/schedule.png" alt="Redémarrage planifié" width="420"/><br/><sub>Redémarrage planifié</sub></td>
    <td><img src="docs/images/setup-wizard.png" alt="Assistant de configuration" width="420"/><br/><sub>Assistant de configuration</sub></td>
  </tr>
</table>

## Installation

Téléchargez la dernière version depuis [Releases](https://github.com/THEREALM00D/nexum/releases) :

- **Installateur** : `nexum-{version}-setup.exe`
- **Portable** : `nexum-{version}-portable.exe`

> **Pas besoin des droits administrateur.** Nexum tourne comme une application normale. Seule la modification des règles du pare-feu Windows les demande : Windows vous demande alors une confirmation (UAC), une fois par modification.

**Avertissement Windows SmartScreen** : l'installeur n'est pas encore signé, Windows peut donc afficher « Windows a protégé votre ordinateur » au premier lancement. Cliquez sur **Informations complémentaires → Exécuter quand même**. Le code source est ouvert (GPL-3.0), et chaque release indique l'empreinte **SHA256** de ses fichiers pour vérifier votre téléchargement :

```powershell
Get-FileHash .\nexum-<version>-setup.exe -Algorithm SHA256
```

## Démarrage rapide

1. Lancez **Nexum** : au premier lancement, l'**assistant de démarrage** s'ouvre
2. Choisissez votre jeu, puis **Installer un nouveau serveur** ou **J'ai déjà un serveur**
3. Suivez les étapes : installation (SteamCMD + serveur), configuration, pare-feu
4. Cliquez sur **Démarrer**, puis partagez l'adresse affichée sous **Rejoindre le serveur** avec vos amis

Vous pouvez relancer l'assistant pour un autre serveur depuis **Serveurs → Assistant de démarrage**.

Voir [docs/installation.fr.md](docs/installation.fr.md) pour le guide complet.

## Documentation

- [Installation](docs/installation.fr.md)
- [Serveurs](docs/servers.fr.md)
- [Dashboard](docs/dashboard.fr.md)
- [Configuration du serveur](docs/configuration.fr.md)
- [Réseau et firewall](docs/network.fr.md)
- [Sauvegardes](docs/backups.fr.md)
- [Planification](docs/scheduling.fr.md)
- [Logs](docs/logs.fr.md)
- [Suivi des joueurs Valheim (Odin-Eye)](docs/valheim-players.fr.md)
- [Mods Valheim](docs/valheim-mods.fr.md)
- [RuneScape: Dragonwilds](docs/dragonwilds.fr.md)
- [Enshrouded](docs/enshrouded.fr.md)
- [ARK: Survival Ascended](docs/ark.fr.md)
- [Arma Reforger](docs/arma-reforger.fr.md)
- [Passer un serveur ARK existant à Nexum](docs/ark-import.fr.md)
- [Changer de PC](docs/moving.fr.md)
- [Politique de signature et confidentialité](docs/code-signing.fr.md)
- [Architecture technique](CLAUDE.md)

## Aide et communauté

- **Questions, aide, idées** : rejoignez le [Discord de Nexum](https://discord.gg/DbJ3WkK5QU) (avec un salon francophone). Depuis l'app : bouton **Aide et Discord** en bas de la barre latérale.
- **Bugs** : ouvrez une [issue sur GitHub](https://github.com/THEREALM00D/nexum/issues/new/choose).

## Stack technique

- Electron 45, React 19, MUI 9, TypeScript 6, Vite 7

## Licence

Open source sous licence [GNU General Public License v3.0 ou ultérieure](LICENSE). Vous êtes libre d'utiliser, étudier, modifier et partager le logiciel ; toute version modifiée que vous distribuez doit rester open source sous la même licence.

## Contribuer

La branche `main` est protégée : toute contribution passe par une Pull Request, et seul le mainteneur du projet peut la merger.

Toute Pull Request part d'une [issue](https://github.com/THEREALM00D/nexum/issues) : créez-la d'abord si elle n'existe pas, puis ajoutez `Closes #<numéro>` à la description de la PR. C'est vérifié en CI (les Pull Requests ouvertes par des bots en sont dispensées).

Les titres de PR doivent suivre [Conventional Commits](https://www.conventionalcommits.org/) (`feat: …`, `fix: …`, `chore: …`), ce qui est vérifié en CI. Les versions et le [CHANGELOG](CHANGELOG.md) sont générés à partir de ces titres par [release-please](https://github.com/googleapis/release-please-action) : `fix` fait monter la version patch, `feat` la version mineure, et une release est publiée en mergeant la PR de release qu'il ouvre. Pour faire tester une branche avant, le workflow **Beta release** (Actions → Run workflow) la publie en préversion `X.Y.Z-beta.N`, proposée seulement aux utilisateurs qui ont activé **Paramètres → Recevoir les versions bêta**.
