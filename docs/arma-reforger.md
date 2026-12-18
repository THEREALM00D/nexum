# Arma Reforger

🇬🇧 English | 🇫🇷 [Français](arma-reforger.fr.md)

Nexum runs the official **Arma Reforger Server** (free, Steam app 1874900). This page covers what is specific to Arma Reforger; the other pages ([installation](installation.md), [network](network.md), [backups](backups.md)…) apply as usual.

## Install

Use the setup wizard (or **Servers → Add server**) and pick **Arma Reforger**:

- **Install a new server**: Nexum downloads the server with SteamCMD (about 12 GB).
- **I already have a server**: choose the folder that contains `ArmaReforgerServer.exe`.

Requirements: 64-bit Windows. The server uses about **2 GB of RAM** on an official scenario with nobody connected, more with players, AI and mods: plan for **4 GB** or more, and **20 GB** of free disk space. Up to 128 players.

Nexum always starts the server with the `config.json` file of the server folder and the `profile` folder next to it (logs, saves, downloaded mods). If `config.json` doesn't exist, Nexum creates it with default settings (scenario Conflict - Everon). If you already had a config file somewhere else, copy it into the server folder as `config.json`.

## Configuration

The **Configuration** page edits `config.json`:

| Section              | What it contains                                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Server               | Server name (the name players search for), scenario, max players (1 to 128), visible in the server browser, crossplay |
| Passwords and admins | Server password, admin password, list of admins                                                                       |
| Game                 | First person only, cross-faction radio, BattlEye, view distances                                                      |
| Network              | Game port (UDP 2001 by default), public port and address, query port (UDP 17777 by default)                           |
| Advanced             | [Launch arguments](configuration.md#launch-arguments)                                                                 |

**The server refuses to start on any invalid value** in `config.json` (unknown key, name over 100 characters, view distance out of range…). Nexum checks the same rules when you save and before every start, and tells you which value to fix. Before every save, the previous file is kept as `config.json.backup`. Keys Nexum doesn't manage (`mods`, `rcon`, `operating`…) are left untouched.

You can save while the server is running: the server doesn't rewrite `config.json`, the change applies on the next start.

**Scenario**: pick one of the official scenarios in the list, or type the ID of a mod's scenario (`{GUID}Missions/name.conf`). Each scenario has its own save: going back to a scenario resumes where it was.

**Mods**: Nexum doesn't manage Arma Reforger mods yet. Add them by hand to the `mods` list of `config.json`; Nexum keeps them when it saves. The server downloads them at startup into its `profile` folder.

**Admins**: players log in as admin by typing `#login <admin password>` in the game chat. The players in the **Admins** list (IdentityId or SteamID, one per line, 20 at most) are admins without the password.

**Launch arguments**: Nexum always adds `-config` and `-profile`. The **Advanced** section offers the useful ones: `-maxFPS` (60, checked by default), `-logStats`, `-freezeCheck`, `-aiLimit`, `-aiPartialSim`, `-disableCrashReporter`.

## Joining the server

The **Join the server** card on the Dashboard shows everything to give to your friends:

- **Name to search for in game**: the server name, in the server browser of the game (if **Visible in the server browser** is on).
- **Direct Join code**: a 10-digit code given by the Arma Reforger servers, to type in **Direct Join** in the game. It changes every time the server starts.
- **Same network**: `IP:2001`.
- **From the Internet**: forward **UDP 2001** on your router to this PC, and apply the firewall rules on the **Network** page.

Only the game port is needed to join. The query port (UDP 17777) answers Steam queries (server lists); you don't need to forward it.

## Second server on the same PC

Change the game port, the public port and the query port (for example 2002, 2002 and 17778). Nexum refuses to start a server whose port is already used by another running server (any game) and tells you which one.

## Stopping and saves

Stopping is **clean**: Nexum sends the server a CTRL+Break signal, the server saves the game and shuts down within a few seconds. The [scheduled restart](scheduling.md) works the same way, but players can't be warned in game (Nexum doesn't talk to the server's admin console yet).

The game saves itself about every 10 minutes and on shutdown, in `profile\profile\.save\game` (one folder per scenario), and resumes the game on its own at the next start. Nexum's [backups](backups.md) zip this folder. A backup made while the server runs contains the game's last save.

Good to know: a server started by Nexum stops when Nexum quits. Nexum asks first and stops it cleanly (see [Quitting Nexum with servers online](installation.md#quitting-nexum-with-servers-online)).

## Logs

The server writes its log to a new folder at every start (`profile\logs\logs_<date>\console.log`); Nexum follows this file and shows it on the **Logs** page, without the many technical lines the game writes while loading (engine, resources, scripts compiled, entity warnings) and the "Resource leaks" block written at shutdown. The session file and the export (**Copy**, **Save**) contain everything. When you copy or save a log for a bug report, the public IP and the Direct Join code are hidden.

## Players

There is no player list in Nexum for Arma Reforger yet. Kicking and banning happen in game, by a logged-in admin.
