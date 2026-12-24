import type { AppErrorCode } from "../types";

// Voir `fr.ts`.
export const APP_ERRORS_EN: Record<AppErrorCode, string> = {
  NO_SERVER_PATH: "No server folder configured.",
  NO_ACTIVE_SERVER: "No server selected. Pick one in the sidebar.",
  SERVER_NOT_FOUND: "This server no longer exists ({{id}}).",
  UNKNOWN_GAME: "Unknown game: {{game}}",
  SERVER_ALREADY_RUNNING: "The server is already running.",
  BULK_ACTION_RUNNING: "An action on all servers is already running.",
  REMOTE_ADMIN_UNAVAILABLE:
    "Command unavailable: enable the server's RCON or REST API (Configuration page).",
  SERVER_NOT_RUNNING: "The server is not running.",
  SERVER_EXE_NOT_FOUND:
    "{{exe}} not found in {{path}}. Install the server from the Installation page, or check the server folder.",
  SERVER_STOP_TIMEOUT: "The server did not respond to the stop request.",
  STOP_BEFORE_RESTORE: "Stop the server before restoring a backup.",
  RESTORE_FOLDER_IN_USE:
    "Another server installed in the same folder is running. Stop it before restoring: this backup also replaces mod data it uses.",
  BACKUP_SOURCE_NOT_FOUND:
    "Nothing to back up: the world folder doesn't exist or is empty ({{path}}). Start the server once so it creates its world.",
  BACKUP_TIMEOUT:
    "The backup took too long and was cancelled (files locked by another program?).",
  BACKUP_FILE_NOT_FOUND: "Backup file not found: {{path}}",
  BACKUP_CORRUPTED:
    "{{name}} is corrupted or incomplete: the backup was probably interrupted while it was being created. Try opening it with 7-Zip to recover what can be.",
  BACKUP_LOCKED: "{{name}} is locked. Unlock it before deleting it.",
  BACKUP_LOCKS_UNREADABLE:
    "Can't read the backup locks ({{path}}): the file is damaged or used by another program. Nothing is deleted until it can be read again; fix or delete the file.",
  PAL_API_DISABLED:
    "The Palworld REST API is off. Enable it on the Configuration page (RESTAPIEnabled), then restart the server.",
  PAL_API_HTTP:
    "The Palworld REST API answered with an error (HTTP {{status}}). A 401 means the admin password doesn't match.",
  PAL_API_TIMEOUT: "The Palworld REST API did not answer within 8 seconds.",
  PAL_API_UNREACHABLE:
    "Can't reach the Palworld REST API. Check that the server is running and the API port matches the configuration.",
  RCON_AUTH_FAILED:
    "RCON rejected the admin password. Check ServerAdminPassword on the Configuration page.",
  RCON_TIMEOUT: "RCON did not answer within 8 seconds.",
  RCON_UNREACHABLE:
    "Can't reach RCON on port {{port}}. Check that the server has finished starting and that RCON is enabled on the Configuration page.",
  ARK_MAP_INVALID:
    "Invalid map name: {{map}}. Letters, digits and “_” only, for example Svartalfheim_WP.",
  ARK_SAVE_DIR_INVALID:
    "Invalid world folder: {{name}}. Letters, digits and _ only, or empty for SavedArks.",
  ARK_MAX_PLAYERS_INVALID: "Invalid player count (1 to {{max}}).",
  ARK_MOD_ID_INVALID:
    "Invalid mod ID: {{id}}. It's the “Project ID” number shown on the mod's CurseForge page.",
  ARK_MOD_NOT_FOUND:
    "No ARK: Survival Ascended mod with ID {{id}} on CurseForge.",
  ARK_MOD_DUPLICATE: "Mod {{id}} is already in the list.",
  ARK_SETTING_INVALID: "Invalid value for {{key}}: {{value}}",
  LAUNCH_ARGUMENTS_INVALID: "Unreadable launch arguments: nothing was saved.",
  ARK_SETTING_UNKNOWN: "Unknown setting: {{key}}",
  ARK_PROFILE_SERVER_RUNNING: "Stop the server to restore a player profile.",
  ARK_PROFILE_NOT_FOUND: "This profile backup no longer exists.",
  STEAMCMD_VERIFY_SERVER_RUNNING: "Stop the server to verify its files.",
  STEAMCMD_VERIFY_UPDATE_AVAILABLE:
    "A game update is available (build {{build}}): SteamCMD can only verify the latest version. Use Update, which also verifies the files.",
  STEAMCMD_VERIFY_VERSION_UNKNOWN:
    "Couldn't confirm that the server is up to date (Steam slow or unreachable, installed version unreadable). Try again, or use Update, which also verifies the files.",
  STEAMCMD_VERIFY_IN_PROGRESS:
    "This server's files are being verified: wait until it finishes before starting it.",
  STEAMCMD_VERIFY_STEAM_LIBRARY:
    "This server is installed in the Steam library: verify its files from Steam (Properties, Installed Files).",
  CONFIG_BACKUP_SERVER_RUNNING:
    "Stop the server, and the other servers that share its config files, to restore it.",
  CONFIG_RESTORE_FAILED:
    'Configuration restore interrupted: can\'t write {{path}} ({{detail}}). The previous configuration was backed up: restore the "Before restore" copy to go back.',
  CONFIG_BACKUP_NOT_FOUND: "This configuration backup no longer exists.",
  CONFIG_BACKUP_FAILED:
    "Couldn't back up the configuration: {{path}} ({{detail}}). Check that the backup folder is reachable.",
  ARK_COPY_FOLDER_RUNNING:
    "Another server installed in the same folder is running: ARK would rewrite its settings when it stops. Stop it first.",
  ARK_COPY_NO_CONFIG:
    '"{{server}}", the copied server, has never been started: start it once before copying its settings.',
  ARK_MODS_SERVER_RUNNING:
    "Stop the server, and any other server installed in the same folder, to clean the mods folder.",
  ARK_MODS_CLEAN_FAILED:
    "Can't delete {{path}} ({{detail}}): a file may be open in another program.",
  ARK_PROFILE_READ_FAILED:
    "Can't read {{path}} ({{detail}}): check that the backup folder is reachable.",
  ARK_PROFILE_COPY_FAILED:
    "Can't copy {{path}} ({{detail}}): check that the folder exists and that you're allowed to write to it.",
  CURSEFORGE_FORBIDDEN:
    "CurseForge rejects this Nexum build's key for mod search.",
  CURSEFORGE_UNAVAILABLE:
    "This Nexum build has no CurseForge key: mod search isn't available.",
  ARK_PORTS_SAME:
    "The game port and the query port must be different (both are UDP).",
  NETWORK_ERROR:
    "Can't reach {{host}} ({{detail}}). Check your Internet connection.",
  HTTP_ERROR: "{{host}} answered with an error (HTTP {{status}}).",
  INVALID_RESPONSE: "Unexpected response from {{host}} (HTTP {{status}}).",
  TOO_MANY_REDIRECTS: "Too many redirects: download cancelled.",
  DOWNLOAD_TIMEOUT: "The download stalled and was cancelled. Try again.",
  PUBLIC_IP_FAILED: "Couldn't get your public IP ({{detail}}).",
  STEAMCMD_FAILED:
    "SteamCMD failed (code {{code}}). The installation log above shows why.",
  STEAMCMD_OLD_BUILD_DENIED:
    "SteamCMD couldn't update this old installation (code {{code}}). Install the server in an empty folder, then copy your saves and settings into it.",
  STEAMCMD_EXTRACT_FAILED: "Couldn't extract SteamCMD: {{reason}}",
  FILE_NOT_FOUND: "File not found: {{path}}",
  ZIP_SYMLINK_REFUSED:
    "Archive refused: it contains a symbolic link ({{name}}). Nexum never extracts such entries, which could write files elsewhere on the PC.",
  INVALID_FILE_NAME: "Invalid file name.",
  FOLDER_OPEN_FAILED: "Couldn't open the folder {{path}}: {{reason}}",
  SERVER_FOLDER_NOT_FOUND:
    "The server folder no longer exists: {{path}}. Check it on the Servers page.",
  MOD_NOT_FOUND: "Mod {{name}} not found on the mod registries.",
  MOD_CODE_INVALID:
    "Invalid format. Expected: Author-ModName-Version (e.g. denikson-BepInExPack_Valheim-5.4.2202).",
  MOD_FILES_IN_USE:
    "The files of mod {{name}} are in use (is the server running?). Stop the server and try again: the installed version was left unchanged.",
  MOD_DOWNLOAD_NOT_HTTPS:
    "Download refused: {{host}} doesn't offer a secure (HTTPS) connection. A mod is code run by the server.",
  BEPINEX_VERSION_UNAVAILABLE:
    "Couldn't get the BepInExPack_Valheim version from Thunderstore.",
  BEPINEX_ZIP_INVALID:
    "Unexpected BepInEx archive: BepInEx/core/BepInEx.dll is missing.",
  PROFILE_NO_R2X:
    "This profile has no export.r2x file: it's not an r2modman/Gale profile.",
  PROFILE_EMPTY: "This profile contains no mods.",
  PROFILE_UNRESOLVED:
    "Couldn't find this profile code on Thunderstore or Hexium. It may have expired: ask for a new one.",
  PROFILE_UNEXPECTED_RESPONSE: "Unexpected answer from the profile service.",
  PROFILE_INVALID_CODE: "Invalid profile code.",
  PROFILE_UNKNOWN_FORMAT: "Unknown profile format.",
  MODPACK_NO_MODS: "No active mod to share.",
  MODPACK_NO_CODE: "Thunderstore didn't return a profile code. Try again.",
  PORT_CONFLICT:
    "Port conflict with a server that is already running: {{list}}",
  VALHEIM_PASSWORD_IN_NAME:
    "The Valheim password must not appear in the server name.",
  VALHEIM_PASSWORD_TOO_SHORT:
    "The Valheim password must be at least 5 characters long (or empty).",
  DW_OWNER_ID_MISSING:
    "Enter your Player ID (OwnerId) on the Configuration page: the Dragonwilds server won't start without it. It's shown at the bottom of the game's Settings menu.",
  DW_OWNER_ID_INVALID:
    "Invalid Player ID: copy it as is from the game's Settings menu (letters and digits only).",
  CONFIG_LOCKED:
    "Stop the server before changing its configuration: it rewrites this file while running.",
  PORT_INVALID: "Invalid port (1 to 65535).",
  PORTS_SAME: "The game port and the beacon port must be different.",
  STOP_BEFORE_WORLD_CHANGE: "Stop the server before switching worlds.",
  WORLD_NOT_FOUND: "World not found: {{name}}",
  NOT_A_WORLD_SAVE: "This file is not a Dragonwilds world save.",
  BACKUP_BEFORE_UPDATE_FAILED:
    'Update cancelled: the world backup failed ({{msg}}). Check the backup folder, or turn off "Back up the world before every update" on the Backups page.',
  ODIN_EYE_NO_URL: "Enter the Odin-Eye address first.",
  ODIN_EYE_INVALID_URL:
    'Invalid Odin-Eye address "{{url}}". Expected format: http://127.0.0.1:21618',
  ODIN_EYE_UNREACHABLE:
    'Nothing answers at {{url}}. Check that the server is running and its world is loaded, that the BepInEx log contains "OdinEye running!", and that this address matches HttpServerAddress in BepInEx/config/org.bepinex.plugins.odineye.cfg.',
  ODIN_EYE_TIMEOUT:
    "{{url}} did not answer within 8 seconds. Check the address and that nothing (firewall, other program) blocks this port.",
  ODIN_EYE_HTTP:
    "{{url}} answered with an error (HTTP {{status}}). Check that this address is Odin-Eye's.",
  ODIN_EYE_NO_ENDPOINT:
    "Something answers at {{url}}, but it's not the Odin-Eye players API. Check the port, and that the plugin is up to date.",
  ENSHROUDED_CONFIG_INVALID:
    "enshrouded_server.json can't be read ({{detail}}): the server wouldn't start. Fix it, or delete it so the server creates a new one on its next start (a .backup copy is kept next to it).",
  ENSHROUDED_GROUP_INVALID:
    "Every group needs a name, and two groups can't share the same one.",
  ENSHROUDED_SLOTS_INVALID:
    "Invalid number of slots: between 1 and {{max}} players, and the groups' reserved slots can't add up to more than that.",
  ARMA_REFORGER_CONFIG_INVALID:
    "config.json can't be read ({{detail}}): the server wouldn't start. Fix it, or delete it so Nexum writes a new one on the next start.",
  ARMA_REFORGER_SCENARIO_INVALID:
    "Invalid scenario: choose one from the list, or enter an ID like {ECC61978EDCC2B5A}Missions/23_Campaign.conf.",
  ARMA_REFORGER_PLAYERS_INVALID:
    "Invalid number of players: between 1 and {{max}}.",
  ARMA_REFORGER_PASSWORD_INVALID: "The server password can't contain spaces.",
  ARMA_REFORGER_ADMIN_PASSWORD_INVALID:
    "The admin password can't contain spaces.",
  ARMA_REFORGER_ADMIN_INVALID:
    "Invalid admin “{{value}}”: enter an IdentityId (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx) or a SteamID (17 digits).",
  ARMA_REFORGER_TOO_MANY_ADMINS: "Too many admins: {{max}} at most.",
  ARMA_REFORGER_NAME_INVALID:
    "The server name is required and can't be longer than {{max}} characters.",
  ARMA_REFORGER_ADDRESS_INVALID:
    "Invalid public address: leave it empty to detect it, or enter an IPv4 address or “local”.",
  ARMA_REFORGER_VIEW_DISTANCE_INVALID:
    "Invalid view distance: between {{min}} and {{max}} m.",
  ARMA_REFORGER_RANGE_INVALID:
    "Invalid value for “{{key}}” in config.json: between {{min}} and {{max}}.",
  ARMA_REFORGER_TYPE_INVALID:
    "Invalid value for “{{key}}” in config.json: the server expects a value of type {{type}}.",
  ARMA_REFORGER_BIND_ADDRESS_INVALID:
    "“{{value}}” isn't a valid listen address: enter an IPv4 address of this PC (like 192.168.1.20).",
  ARMA_REFORGER_PLATFORMS_INVALID:
    "Invalid platforms: without crossplay, the server accepts a single platform or all of them, not two.",
  ARMA_REFORGER_PLATFORMS_UNKNOWN:
    "Invalid “game.supportedPlatforms” in config.json: use PLATFORM_PC, PLATFORM_XBL and PLATFORM_PSN, once each. For the game default, remove this key.",
  ARMA_REFORGER_RCON_INCOMPLETE:
    "Invalid “rcon” block in config.json: it needs an address and a password of at least 3 characters, without spaces.",
  ARMA_REFORGER_CONFIG_CHANGED:
    "config.json has changed since you opened it. Discard your changes to reload it, then edit it again.",
  ARMA_REFORGER_MOD_ID_INVALID:
    "“{{value}}” isn't a Workshop mod: enter its ID (16 characters, like 5965550F24A0C152) or the link to its page.",
  ARMA_REFORGER_MOD_NOT_FOUND:
    "No mod {{id}} on the Arma Reforger Workshop: the server wouldn't start with it.",
  ARMA_REFORGER_MOD_DUPLICATE: "{{name}} is already in the list.",
  ARMA_REFORGER_MOD_VERSION_INVALID:
    "Version {{version}} isn't published on the Workshop: the server wouldn't start with it.",
  ARMA_REFORGER_WORKSHOP_UNREADABLE:
    "The Arma Reforger Workshop page couldn't be read (the site may have changed). Adding a mod by its ID still works.",
  ARMA_REFORGER_MODS_SERVER_RUNNING:
    "Stop the server first: it uses the downloaded mods.",
  ARMA_REFORGER_MODS_DEPENDENCIES_UNKNOWN:
    "Nexum can't read the dependencies of these downloaded mods: {{names}}. Their download may be incomplete: start the server once to finish it, then clean up.",
  ARMA_REFORGER_RCON_INVALID:
    "The rcon block of config.json has an invalid port or password. Fix it or remove it, then try again.",
  ARMA_REFORGER_RCON_SERVER_RUNNING:
    "Stop the server before enabling RCON: it only reads this setting when it starts.",
  ARMA_REFORGER_MODS_CLEAN_FAILED: "Couldn't delete {{path}} ({{detail}}).",
  ARMA_REFORGER_MOD_SETTINGS_INVALID:
    "Invalid mod settings: a JSON object is expected. Nothing was written.",
  ARMA_REFORGER_MOD_FILE_NOT_FOUND:
    "{{path}} is no longer in the server's profile folder. Refresh the list.",
  ARMA_REFORGER_MOD_FILE_CHANGED:
    "The file changed since you opened it: nothing was written. Copy your changes, then close it and open it again.",
  ARMA_REFORGER_MOD_FILE_INVALID:
    "Invalid JSON, nothing was written: {{detail}}",
  ARMA_REFORGER_MOD_FILE_LOCKED:
    "Stop the server before saving: a mod can rewrite its file while the server runs.",
  ARMA_REFORGER_MOD_FILE_FAILED: "Can't read or write {{path}} ({{detail}}).",
  TRANSFER_FILE_INVALID:
    "This file isn't a valid Nexum export, or it has been edited.",
  TRANSFER_FILE_TOO_NEW:
    "This file comes from a newer version of Nexum: update Nexum to import it.",
  TRANSFER_TARGET_RUNNING:
    "The server “{{name}}” uses these folders and is running: stop it or choose other folders.",
  TRANSFER_WRITE_FAILED:
    "Can't write {{path}} ({{detail}}): check that the folder exists and that you're allowed to write to it. No server was added.",
  STOP_BEFORE_EXPORT:
    "Stop the server before exporting it: its world must not change during the copy.",
};
