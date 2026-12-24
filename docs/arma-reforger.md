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

The **Configuration** page edits `config.json`. It has two tabs: **Settings** (below) and [**Raw file**](#raw-file).

| Section              | What it contains                                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Server               | Server name (the name players search for), scenario, max players (1 to 128), visible in the server browser, crossplay, accepted platforms, mods required by default |
| Passwords and admins | Server password, admin password, list of admins                                                                                                                     |
| Game                 | First person only, cross-faction radio, BattlEye, view distances, minimum grass distance, voice chat interface, fast validation                                     |
| AI                   | AI limit, disable AI                                                                                                                                                |
| Players and queue    | Queue size, slot reservation, player save interval, player list sync                                                                                                |
| World saves          | Auto-save interval, hive ID                                                                                                                                         |
| Network              | Game port (UDP 2001 by default), public port and address, query port (UDP 17777 by default)                                                                         |
| Advanced             | Automatic shutdown, crash reports, AI paths in memory, listen addresses, [launch arguments](configuration.md#launch-arguments)                                      |

**The server refuses to start on any invalid value** in `config.json` (unknown key, name over 100 characters, password with a space, view distance out of range…). Nexum checks the same rules when you save and before every start, and tells you which value to fix. Before every save, the previous file is kept as `config.json.backup`. Keys this page doesn't manage (`mods`, `rcon`…) are left untouched; mods are managed in the [Mods page](#mods).

You can save while the server is running: the server doesn't rewrite `config.json`, the change applies on the next start.

A setting missing from your `config.json` shows its default value. Nexum doesn't fill your file with optional settings (platforms, grass, AI, queue, saves, listen addresses…): it only writes them once you change them.

**Scenario**: pick one of the official scenarios in the list, or a scenario from an active mod (listed as `Scenario (Mod)` once the mod is in the [Mods page](#mods)), or type a scenario ID (`{GUID}Missions/name.conf`). Each scenario has its own save: going back to a scenario resumes where it was.

**Admins**: players log in as admin by typing `#login <admin password>` in the game chat. The players in the **Admins** list (IdentityId or SteamID, one per line, 20 at most) are admins without the password.

**Accepted platforms**: without crossplay, the server accepts a single platform or all of them. It refuses to start with two (tested).

**Hive ID**: a save belongs to its hive ID. ⚠️ With another ID, the server starts a new game instead of resuming the current one (tested).

**Listen addresses**: leave them as they are unless this PC has several addresses. With an address that isn't one of this PC's, the server doesn't start (tested).

**Launch arguments**: Nexum always adds `-config` and `-profile`. The **Advanced** section offers the useful ones: `-maxFPS` (60, checked by default), `-logStats`, `-freezeCheck`, `-aiLimit`, `-aiPartialSim`, `-disableCrashReporter`. The AI limit and crash reports also have their own setting in `config.json`: use only one of the two. The page warns you when both are set.

### Raw file

This tab shows the whole `config.json` as text, to change a setting that has no field or to repair a file the server can't read. ⚠️ It shows the passwords.

- Syntax errors and keys written twice are shown with their line, and block saving. **Format** puts one setting per line without changing the values.
- Nexum refuses to save an invalid value for a setting it knows. It can't check the other keys, nor the mods list: the server refuses to start on any key it doesn't know.
- The text is saved exactly as you typed it, and the previous file is kept as `config.json.backup`. If the file has changed since you opened it, Nexum doesn't overwrite it: discard your changes to reload it.

## Mods

The **Mods** page manages the server's mods from the [Arma Reforger Workshop](https://reforger.armaplatform.com/workshop). Nexum writes the list in `config.json` (`mods`): **the server downloads the mods and their dependencies itself at every start**, into `profile\addons`, and updates them. Changes made while the server runs apply at the next start. Players don't install anything: the game downloads the server's mods when they join.

- **Add** a mod with its ID (16 characters) or by pasting the address of its Workshop page. Nexum checks on the Workshop that it exists: an unknown ID prevents the server from starting (tested).
- **Browse the Workshop** tab: search mods, sort them by subscribers (default), popularity or newest, filter them by category, and click **Add**. Each result shows its subscribers and its share of positive ratings. The Workshop also searches mod IDs: with a short word made of digits and letters A to F, like `ace`, unrelated mods come first. Add a word (`ace medical`). Sorted by subscribers, the Workshop may skip a few mods that have the same number of subscribers (often 0): use another sort to see them all.
- Each mod shows its author, size, the version the server downloaded and the number of scenarios it brings. Its **dependencies** (dependencies of dependencies included) are folded under it, with their total size: the server downloads them along with the mod, no need to add them.
- **Version**: **Latest** (the server updates the mod at every start) or a pinned version. A pinned mod behind the Workshop shows a chip with the newer version. ⚠️ An old version may no longer work with the updated game: the server then refuses to start (tested with a mod whose scripts no longer compile). Choose **Latest** to get it back.
- The switch **disables** a mod: Nexum removes it from `config.json` (the server ignores any other way of disabling it, tested) and keeps it in the list, with its version, to enable it again later.
- The scenarios of active mods appear in the **Scenario** list of the Configuration page. ⚠️ If you disable or remove the mod the selected scenario comes from, the server refuses to start (tested): the page warns you.
- A **Not on the Workshop** chip marks a mod that was removed from the Workshop: the server may refuse to start with it.

The server keeps the files of a mod removed from the list: it's listed under **Downloaded by the server, not in the list**, at the bottom of the list, where you can add it back. **Clean the mods folder** (server stopped) deletes them and shows the space freed. Mods in the list (even disabled), their dependencies and the mods of another Nexum server installed in the same folder are never touched, nor the saves. Nexum reads the dependencies in the downloaded mods, so the cleanup also works offline. If a download is incomplete, they can't be read: that section stays hidden until the server has finished downloading the mod (start it once).

### Mod settings

Some mods, such as [ACE](https://anvil.acemod.org) or WCS, read their server settings from the `missionHeader` block of `config.json`. The **Mod settings** tab edits that block only; the rest of the file is left untouched, and the previous file is kept as `config.json.backup`.

1. In the mod's documentation, copy the `missionHeader` template (ACE gives one per module).
2. Click **Add a template** and paste it as it is. Nexum adds it to the settings already there. For the same key, the template's value replaces the old one.
3. Change the values in the editor, then click **Save**. The server applies them at its next start.

For example, with ACE Compass and ACE Finger, both templates end up in the same `m_ACE_Settings` block. Nexum shows the line of a JSON error, and refuses a key written twice in the same block, because one of the two values would be lost.

- ⚠️ **Keep every key of the template**, even those you don't change: a missing key may be 0 instead of its default value.
- ⚠️ **The game doesn't report mistakes**: the server starts with a misspelled key or a wrong type of value, without any message in the logs (tested). If a setting has no effect, check its name in the mod's documentation.
- Not every mod has settings: RHS - Status Quo has none. Others use their own file: see [Mod files](#mod-files).
- The settings of a mod removed from the list stay in this block and have no effect. Delete them in the editor if you no longer need them.
- The scenario's own settings (`m_sName`, `m_iPlayerCount`…) are in the same block, so they appear here too.

### Mod files

Other mods, such as Freedom Fighters or Server Admin Tools, keep their settings in their own file, in the server's `profile\profile` folder. The **Mod files** tab lists the JSON files of that folder and its subfolders, and edits them.

1. Start the server once with the mod: mods usually create their file at that moment. Then stop the server.
2. Open the file from the list. If it's written on a single line, click **Format** to get one setting per line. The values don't change.
3. Change the values, then click **Save**. The mod reads them at the next start.

- **Saving requires a stopped server**, because a mod can rewrite its file while the server runs. You can still open a file to read it.
- Nexum shows the line of a JSON error and doesn't save the file until it's fixed. It doesn't know the settings of each mod: for their names and values, see the mod's documentation.
- The previous version is kept next to the file, as `.backup`. These files are also part of the [configuration backups](backups.md#configuration-files) and of the [server export](moving.md).
- Game saves, mod databases (folders starting with a dot), files over 5 MB and `ServerAdminTools_Stats.json` (statistics rewritten all the time) aren't listed. For a file in another format, click **Open the folder**.
- ⚠️ These files may contain secrets, such as the address of a Discord webhook. Check them before sharing them.

## Joining the server

The **Join the server** card on the Dashboard shows everything to give to your friends:

- **Name to search for in game**: the server name, in the server browser of the game (if **Visible in the server browser** is on).
- **Direct Join code**: a 10-digit code given by the Arma Reforger servers, to type in **Direct Join** in the game. It changes every time the server starts.
- **Same network**: `IP:2001`.
- **From the Internet**: forward **UDP 2001** on your router to this PC, and apply the firewall rules on the **Network** page.

Only the game port is needed to join. The query port (UDP 17777) answers Steam queries (server lists); you don't need to forward it.

## Second server on the same PC

Change the game port, the public port and the query port (for example 2002, 2002 and 17778). Nexum refuses to start a server whose port is already used by another running server (any game) and tells you which one. If you copied the first server's folder and [RCON](#players) is on, also change `port` in the `rcon` block of `config.json` (for example 20000).

## Stopping and saves

Stopping is **clean**: Nexum sends the server a CTRL+Break signal, the server saves the game and shuts down within a few seconds. The [scheduled restart](scheduling.md) works the same way, but players can't be warned in game (the game has no command to message them).

The game saves itself about every 10 minutes and on shutdown, in `profile\profile\.save\game` (one folder per scenario), and resumes the game on its own at the next start. Nexum's [backups](backups.md) zip this folder, together with the database of persistence mods such as Freedom Fighters (`profile\profile\.db`: characters, towns, vehicles), which the game writes at the same time. Restoring a backup puts both back, so they always match. A backup made while the server runs contains the game's last save.

Good to know: a server started by Nexum stops when Nexum quits. Nexum asks first and stops it cleanly (see [Quitting Nexum with servers online](installation.md#quitting-nexum-with-servers-online)).

## Logs

The server writes its log to a new folder at every start (`profile\logs\logs_<date>\console.log`); Nexum follows this file and shows it on the **Logs** page, without the many technical lines the game writes while loading (engine, resources, scripts compiled, entity warnings), the "Resource leaks" block written at shutdown, and the five `[RCON]` lines the server adds every time Nexum reads the player list. The session file and the export (**Copy**, **Save**) contain everything. When you copy or save a log for a bug report, the public IP, the Direct Join code and the players' IdentityIds are hidden.

## Players

Nexum reads the player list through **RCON**, the server's remote admin console. It is off by default:

1. Stop the server.
2. On the Dashboard, click **Enable RCON**. Nexum adds an `rcon` block to `config.json`, with a random password.
3. Start the server.

The Dashboard then shows how many players are online, and the **Players** page keeps the history: name, playtime, sessions. The ID shown under each name is the player's IdentityId, the one to put in the **Admins** list. The server doesn't give the players' IP addresses. The list is read every 30 seconds: a shorter visit may not be counted.

The access created by Nexum can only be reached from this PC and can only read the player list: there is no port to open. It uses UDP port 19999, or the next free one if another of your servers uses it. If `config.json` already has an `rcon` block with a password, Nexum uses it without changing it.

Kicking and banning happen in game, by a logged-in admin.
