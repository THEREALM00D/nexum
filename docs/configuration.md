# Server configuration

🇬🇧 English | 🇫🇷 [Français](configuration.fr.md)

Each game has its own **Configuration** page. This page covers **Palworld**: a graphical editor for the `PalWorldSettings.ini` file.

- **Valheim**: launch settings (name, world, password, modifiers), passed to the server at startup. Until you choose a name, the server is called "Valheim Server - hosted by Nexum", in Nexum's language
- **Astroneer**: the `Engine.ini` and `AstroServerSettings.ini` files. Change them only while the server is stopped: Astroneer doesn't keep changes made while it is running
- **RuneScape: Dragonwilds**: see [its page](dragonwilds.md)
- **Enshrouded**: see [its page](enshrouded.md)
- **ARK: Survival Ascended**: see [its page](ark.md)
- **Arma Reforger**: see [its page](arma-reforger.md)
- **Launch arguments**: every game, see [below](#launch-arguments)

If you leave a page with unsaved changes (sidebar, another server, a notification button, a wizard step), Nexum asks first: **Keep editing** stays on the page with your changes, **Discard changes** leaves without saving. This applies to every configuration page, the schedule, the launch arguments and the mod file editors.

## Source file

```
{serverPath}/Pal/Saved/Config/WindowsServer/PalWorldSettings.ini
```

Nexum reads this file when the **Configuration** page loads, and writes changes when you click **Save**.

> ⚠️ The server must be **restarted** for changes to take effect.

## Difficulty presets

Three predefined presets change about twenty settings in one click:

### Casual

- XP, capture, and drop rates ×2 to ×3
- Damage taken greatly reduced
- Fast regeneration
- No death penalty
- No invasions

### Normal

- All settings at Palworld's default values

### Hard

- XP and capture rates reduced (×0.8)
- Damage taken increased
- Death penalty active
- Invasions enabled

## Main settings

### Server

| Setting              | Description                                  |
| -------------------- | -------------------------------------------- |
| `ServerName`         | Name shown in the server list                |
| `ServerDescription`  | Short description                            |
| `AdminPassword`      | Admin password (required for the REST API)   |
| `ServerPassword`     | Password to join the server (empty = public) |
| `ServerPlayerMaxNum` | Maximum number of players (default 32)       |
| `PublicPort`         | Game listening port (default 8211, UDP)      |
| `Region`             | Hosting region                               |

### REST API

| Setting          | Description                                        |
| ---------------- | -------------------------------------------------- |
| `RESTAPIEnabled` | Enables the local REST API (recommended for Nexum) |
| `RESTAPIPort`    | HTTP port for the API (default 8212)               |

> **Important**: with the REST API enabled, Nexum can show players, handle kick/ban, and cleanly stop the server with a save.

### RCON

| Setting       | Description               |
| ------------- | ------------------------- |
| `RCONEnabled` | Enables the RCON protocol |
| `RCONPort`    | RCON port (default 25575) |

### Gameplay (selected)

| Setting                  | Description                                          |
| ------------------------ | ---------------------------------------------------- |
| `Difficulty`             | Overall difficulty (None / Easy / Normal / Hard)     |
| `DayTimeSpeedRate`       | Daytime speed                                        |
| `NightTimeSpeedRate`     | Nighttime speed                                      |
| `ExpRate`                | XP multiplier                                        |
| `PalCaptureRate`         | Pal capture rate                                     |
| `DeathPenalty`           | Death penalty (None / Item / ItemAndEquipment / All) |
| `bIsPvP`                 | Enables PvP                                          |
| `bEnableInvaderEnemy`    | Enables raids/invasions                              |
| `bEnableFriendlyFire`    | Friendly fire                                        |
| `bEnableNonLoginPenalty` | Counts offline time against bases                    |

> Over **170 settings** are available in the editor. See the [official Palworld docs](https://docs.palworldgame.com) for the full list.

## Saving the configuration

The **Save** button:

1. Writes all changed values into `PalWorldSettings.ini`
2. Preserves the structure and the `[/Script/Pal.PalGameWorldSettings]` section
3. Shows a success or error notification

> If the server is running, **restart it** from the Dashboard to apply the changes.

## Launch arguments

Every game has a **Launch arguments** card. Palworld: **Installation** page; ARK: **Configuration → Essentials → Advanced**; other games: **Advanced** section of their **Configuration** page. Changes apply at the next server start.

**Known arguments**: tick them, no need to know their syntax. The exact argument is shown under each description. Those that take a value get a field, filled with the game's default when there is one.

| Game     | Known arguments                                                                                                                                                                                                               |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Palworld | Public lobby (`-publiclobby`), multi-thread performance flags (`-useperfthreads -NoAsyncLoadingThread -UseMultithreadForDS`), server worker threads (`-NumberOfWorkerThreadsServer=`), game data API (`-enable-gamedata-api`) |
| Valheim  | Save interval (`-saveinterval`), game backups (`-backups`, `-backupshort`, `-backuplong`), instance ID (`-instanceid`), world keys `-setkey nobuildcost`, `playerevents`, `passivemobs`, `nomap`                              |

Other games have no documented argument that Nexum doesn't already set elsewhere: only custom arguments.

**Custom arguments**: one line per argument, with its value (`-log`, `-port 2456`). Untick a line to stop sending it without deleting it; the trash icon deletes it.

Saving is refused while a ticked argument has an empty or invalid value (whole number expected, or a value without spaces) or while a custom line is empty: the field shows the error.

> Upgrading from an older version: the old text field became enabled custom lines, and an argument of the list written there as is (`-saveinterval 600`) became the ticked known argument. Palworld's former **Public lobby** and **Performance flags** boxes keep their state. Known arguments are now sent before custom ones.

The **Logs** page shows the arguments actually sent at each start (`[Manager] Arguments: …`).

## Tips

- **Enable RESTAPI** from the start to make use of all of Nexum's features
- Set a **strong admin password**: it's used for both the REST API and RCON
- **Back up your INI file** before trying a preset (the preset button overwrites the affected values)
