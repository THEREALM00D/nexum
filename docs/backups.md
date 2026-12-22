# Backups

🇬🇧 English | 🇫🇷 [Français](backups.fr.md)

ZIP backups of each server's worlds.

## What gets backed up?

**Palworld**: Nexum zips the following folder:

```
{serverPath}/Pal/Saved/SaveGames/
```

This folder contains:

- The world state (terrain, structures, Pals)
- Player inventories and progression
- The ban list
- Save settings

> The `PalWorldSettings.ini` file is **not** included in the backup — it lives in `Pal/Saved/Config/WindowsServer/`.

**Valheim**: Nexum zips the `worlds_local` folder (in `%USERPROFILE%\AppData\LocalLow\IronGate\Valheim`, or in the **Saves folder** set in **Configuration**), plus the shared map of the ValheimPlus mod (`BepInEx\vplus-data` in the server folder) when it exists. This folder holds the map of every world of the servers installed in the same folder: restoring a backup brings all of them back to that date.

**Astroneer**: Nexum zips `{serverPath}/Astro/Saved/SaveGames/`.

**RuneScape: Dragonwilds**: Nexum zips `{serverPath}/RSDragonwilds/Saved/SaveGames/` (every world of the server, one `.sav` file each). The same page has a **Worlds** card to pick the world loaded at startup and to import a single-player world, see [RuneScape: Dragonwilds](dragonwilds.md).

**Enshrouded**: Nexum zips the server's save folder (`savegame` by default, or the folder set in **Configuration → Advanced**): the world `world0.ksd` and the copies the game keeps in `savegame/backup`. See [Enshrouded](enshrouded.md).

**ARK: Survival Ascended**: Nexum zips the world folder of the chosen map (`ShooterGame\Saved\SavedArks\<map>`, or `ShooterGame\Saved\<world folder>\<map>` when the **World folder** field is set), without the full copies the game keeps next to it (`.arkrbf` and `.bak` files, about 6 times the size of the world). With RCON on, Nexum asks the server to save (`SaveWorld`) right before zipping a running server. Nexum also zips the mods' data (`ShooterGame\Saved\SaveGames`: admin panel, structures, pets…). See [ARK: Survival Ascended](ark.md).

**Arma Reforger**: Nexum zips the game's save folder `profile\profile\.save\game` (one folder per scenario) and the database of persistence mods such as Freedom Fighters (`profile\profile\.db`: characters, towns, vehicles). See [Arma Reforger](arma-reforger.md).

> Mod data is stored in the ZIP under `nexum-extra\`, next to the world. It is restored with the world, so the two always match.

## Configuration

### Backup folder

Default: `{userData}/servers/<server id>/backups` (typically `%APPDATA%\Nexum\servers\<server id>\backups`). Installs that started as ServerForge are moved there from `%APPDATA%\server-forge` automatically, with their backups and settings.

You can choose a different folder (external drive, NAS) via the **folder** button. Choosing the default folder again goes back to the default: the folder then follows Nexum's data folder.

### Rotation

The **Backups to keep** field defines how many backups are retained. Once the count is exceeded, the oldest ones are deleted automatically.

- `0`: no rotation, everything is kept
- up to `1000`
- `10` (default): keeps the 10 most recent

Backups made **before an update** (see below) are counted separately: with `10`, Nexum keeps the last 10 regular backups **and** the last 10 pre-update backups. A series of automatic backups can therefore never remove the copy of the world from before the patch.

[Locked backups](#lock-a-backup) don't count and are never deleted by rotation.

### Automatic backup

Interval selector:

| Option   | Frequency        |
| -------- | ---------------- |
| Disabled | No auto backup   |
| 15 min   | Every 15 minutes |
| 30 min   | Every 30 minutes |
| 1 h      | Every hour       |
| 3 h      | Every 3 hours    |
| 6 h      | Every 6 hours    |
| 12 h     | Every 12 hours   |
| 1 day    | Once a day       |

> Automatic backup only runs **while the server is running**.

Each running server is backed up on its own interval, whether it is selected in Nexum or not. The first backup happens one interval after the server starts, and the count starts over when it stops. When several servers are due at the same time, their backups run one after the other, so the running servers never compete for the disk and CPU.

### Backing up a running server

A backup made while the server runs (automatic backup, **Create a backup** button, backup before a mod update) goes through these steps:

1. **Palworld**: Nexum first asks the server to save through the REST API (`/v1/api/save`), so the backup contains the world as it is right now. The REST API must be enabled in **Configuration**. Without it (or if the server doesn't answer), the backup contains the game's last autosave (`AutoSaveSpan` setting).
2. **Other games**: they cannot save on command, so the backup contains the last save written by the game:

   | Game                   | Game autosave                                                |
   | ---------------------- | ------------------------------------------------------------ |
   | Valheim                | Every 30 min by default, and on shutdown                     |
   | Astroneer              | `AutoSaveGameInterval` (900 s by default, **Configuration**) |
   | RuneScape: Dragonwilds | Every 5 min                                                  |
   | Enshrouded             | About every 5 min, and on shutdown                           |
   | ARK (without RCON)     | `AutoSavePeriodMinutes` (15 min by default)                  |
   | Arma Reforger          | About every 10 min, and on shutdown                          |

3. Nexum waits until the game has finished writing its save files (no file changed for 5 s, 30 s at most) before zipping, so a file is never caught half-written. If the game writes again while the ZIP is being created, the ZIP is made a second time.

The server logs say what happened, for example `Backup created: backup-….zip` followed by `The backup contains the last save written by the game (14:32:05).` For the most recent progress in a game without a save command, stop the server (it saves on shutdown) and back up then.

### Backup before every update

**Back up the world before every update** option, on by default. A game or mod patch that breaks the world no longer costs you any progress. Nexum backs up the world:

- before every game update from the **Installation** page (and the setup wizard);
- before the game update done by the [scheduled restart](scheduling.md);
- before **Update** and **Update all** on the Mods page (Valheim), with a single backup for the whole batch.

These backups are named `backup-YYYY-MM-DD_HH-MM-SS-before-update.zip` and are tagged **Before update** in the list. To roll back, restore it while the server is stopped (and reinstall the older mod versions if needed).

- Nothing is backed up for a **first install** (no world yet) or if the world folder doesn't exist yet or is empty.
- If the backup **fails** (backup folder unreachable, disk full…), the update **does not run** and a message explains why. Fix the folder, or turn the option off to update anyway.

## Actions

### Create manually

**Create a backup** button:

1. Zips the save folder (compression level 9 = max)
2. Names the file `backup-YYYY-MM-DD_HH-MM-SS.zip`
3. Applies rotation if needed
4. Shows a success notification

Creating a backup can take from a few seconds to several minutes depending on the world's size.

In the list, each backup shows its date and size; hover the date to see the file name.

### Restore

**Restore** button on each backup:

1. Confirmation required
2. **The server must be stopped** (the button is disabled otherwise). When mod data is restored too, every other server installed in the same folder must be stopped as well.
3. The current save folder, and the mod data folders the backup contains, are replaced by the ZIP's contents. A mod data folder that didn't exist when the backup was made is removed. If one folder can't be replaced (a file open in another program), nothing changes.

A backup made before Nexum saved a mod data folder restores the world only: the confirmation lists the folders that will stay as they are.

> ⚠️ Restoring **overwrites** the current save. Make a manual backup before restoring if you want to be able to roll back.

### Lock a backup

The **padlock** button on each backup keeps it for good, for example the world right before the final boss:

1. Click the padlock, add a note if you want ("Before the final boss"), then **Lock**.
2. The padlock turns green and the note shows under the date.

A locked backup is never deleted by rotation and doesn't count toward **Backups to keep**: with `10`, Nexum still keeps the 10 most recent unlocked backups. It can't be deleted either until it is unlocked. Click the padlock again to edit the note or **Unlock** it.

The locks are saved in `backups.json`, in the backup folder.

### Delete

**Delete** button on each backup — confirmation required. A locked backup must be unlocked first.

## Configuration files

The **Configuration** tab of the Backups page (every game) keeps copies of the game's config files, apart from the world:

| Game                   | Files                                                      |
| ---------------------- | ---------------------------------------------------------- |
| Palworld               | `PalWorldSettings.ini`, `GameUserSettings.ini`             |
| ARK                    | `GameUserSettings.ini`, `Game.ini`                         |
| Astroneer              | `AstroServerSettings.ini`, `Engine.ini`                    |
| RuneScape: Dragonwilds | `DedicatedServer.ini`                                      |
| Enshrouded             | `enshrouded_server.json`                                   |
| Arma Reforger          | `config.json`, [mod files](arma-reforger.md#mod-files)     |
| Valheim                | admin, banned and permitted lists, `BepInEx/config` folder |

A copy is made only when a file changed since the last one, so the copies stay small and each one is a real change. On by default:

- **Automatic backup**: every hour while the server runs (same choices as the world backup).
- **Back up before each save**: when Nexum writes a game config file (settings, lists, a mod's settings, launch line import, copy to other ARK servers…, the latter even when this is off). One copy per save, even when several files are written. For Valheim, the Configuration page settings are launch arguments, not a file: the lists (admins, banned, allowed) and mod settings are what make a copy.
- **Back up before each start**: the game, an update or a mod often rewrites its config at startup.
- **Backups to keep**: 20 by default (1 to 100), all kinds together.

Each copy shows its date, why it was made (**Before save**, **Before start**, **Before restore**), the files that changed since the previous copy and its size.

- **Compare**: compares the copy with the current files, file by file. **− Before** (in red): what the copy holds; **+ Now** (in green): what's there today. Only changed lines are shown, with two lines around them. Valheim lists and mod settings have a readable name ("Admin list", "Mod · name.cfg"). Passwords are hidden.
- **Restore** (server stopped): puts the files of the copy back. The current configuration is backed up first, and each file keeps a `.backup` copy. A file that didn't exist in the copy is left as it is.
- **Delete**: removes a copy.

The copies are in `<backup folder>\config\`.

## ARK: player profiles

A player's level, experience and engrams are in their own profile file (`<EOS ID>.arkprofile`), next to the world. To fix a single player (bug, failed transfer) without rolling the whole world back for everyone, the ARK Backups page has a **Player profiles** tab, next to **World**.

### Settings

- **Profile backup**: interval, the same choices as the world backup, **Disabled** by default. Runs while the server is running, and also a few seconds after a player disconnects (the game writes the profile then; needs RCON, which Nexum uses to see who is online).
- Only the profiles that **changed** since their last backup are copied: a player who hasn't played keeps their old versions instead of filling the list with identical copies.
- **Backups to keep per player**: 1 to 100, 10 by default.
- **Announce each backup in game**: a short chat message (RCON) after a scheduled backup or **Back up now**, not after a disconnection.

Each version holds the player's `.arkprofile`, their `.arktributetribe` and their tribe's `.arktribe` file, copied as is in `<backup folder>\player-profiles\<world folder>\<map>\<EOS ID>\<date>\` (`SavedArks`, or the **World folder** field). Profiles are per world: another map or world folder shows its own players.

### Restore one player

The list shows each player (name, survivor name, EOS ID) with their number of backups; search by name or ID. Unfold a player, then click **Restore** on a version, **with the server stopped** (it would overwrite the profile otherwise).

- Level, experience and engrams go back to that version.
- The character in the world, its inventory, the tribe and the other players don't change: they are part of the world save. The tribe file is kept in each version for reference but never restored, since all members share it.
- The current profile is backed up first (even if the game wrote it a second ago), so you can go back.

## Best practices

- **Enable auto backup** from the start (every hour, for example)
- **Check periodically** that backups are being created correctly (check the logs and timestamps)
- **Store backups on a different drive** than the server's (in case of a disk failure)
- **Test a restore** at least once to make sure the process works
- Keep **Back up the world before every update** on: you can roll back if a game or mod update breaks the world

## Recovering from a problem

If the server no longer starts after corruption:

1. Stop the server in the Dashboard (if it's zombied)
2. Go to **Backups**
3. Restore the most recent working backup
4. Restart the server

### Valheim: built-in `.old` files

Valheim itself keeps a copy of the previous save state next to the active one (`worldname.db.old` / `worldname.fwl.old`), refreshed on each save cycle. Since Nexum's ZIP backup already includes the whole save folder, these `.old` files are already captured in every backup automatically. In a pinch, without even going through Nexum, you can restore one manually by removing the `.old` extension — useful if corruption happened between two scheduled backups.
