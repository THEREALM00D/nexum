export default {
  armaReforgerConfig: {
    title: "Configuration",
    subtitle: "config.json + launch arguments",
    notice:
      "Changes apply on the next server start. The server checks config.json at startup and refuses to start on any invalid value: Nexum checks the same rules before saving. Mods are managed in the Mods page; the RCON console is kept as it is in the file.",
    tabs: { settings: "Settings", raw: "Raw file" },
    platforms: {
      default: "Game default",
      PLATFORM_PC: "PC only",
      PLATFORM_XBL: "Xbox only",
      PLATFORM_PSN: "PlayStation only",
      all: "PC, Xbox and PlayStation",
    },
    duplicates: {
      aiLimit:
        "The AI limit is also set in the launch arguments (-aiLimit). Keep only one: uncheck the argument, or put this setting back to -1.",
      disableCrashReporter:
        "Crash reports are turned off by the -disableCrashReporter launch argument. To send them, uncheck it.",
    },
    raw: {
      unreadable:
        "Couldn't read config.json. It may be open in another program.",
      notice:
        "The whole config.json, as is, passwords included. Nexum checks the settings it knows before saving. The server refuses to start on any key it doesn't know: Nexum can't check those. Changes apply on the next server start.",
      format: "Format",
      formatHint: "One setting per line. Values don't change.",
      discard: "Discard changes",
      save: "Save",
      saved: "config.json saved",
    },
    groups: {
      server: "Server",
      access: "Passwords and admins",
      gameplay: "Game",
      ai: "AI",
      players: "Players and queue",
      persistence: "World saves",
      network: "Network",
      advanced: "Advanced",
    },
    fields: {
      name: {
        label: "Server name",
        description: "Shown in the game's server browser (100 characters max).",
      },
      scenarioId: {
        label: "Scenario",
        description:
          "Map and game mode loaded by the server. Pick an official scenario or one from an active mod (Mods page), or type a scenario ID ({GUID}Missions/name.conf). Each scenario keeps its own save.",
      },
      maxPlayers: {
        label: "Max players",
        description: "1 to 128.",
      },
      visible: {
        label: "Visible in the server browser",
        description:
          "Off: players join only with the Direct Join code or the address.",
      },
      crossPlatform: {
        label: "Crossplay",
        description:
          "Lets Xbox and PlayStation players join. Every mod must then be available on consoles.",
      },
      password: {
        label: "Server password",
        description:
          "Asked of players to join. No spaces. Empty = open to everyone.",
      },
      passwordAdmin: {
        label: "Admin password",
        description:
          "Typed in the game chat (#login <password>) to become an admin. No spaces.",
      },
      admins: {
        label: "Admins",
        description:
          "One per line: IdentityId (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx) or SteamID (17 digits), 20 at most. They log in without the password.",
      },
      disableThirdPerson: {
        label: "First person only",
        description: "Disables the third-person view.",
      },
      VONCanTransmitCrossFaction: {
        label: "Cross-faction radio",
        description: "Lets players talk on the radio to the other faction.",
      },
      battlEye: {
        label: "BattlEye",
        description: "Anti-cheat. Keep it on for a public server.",
      },
      serverMaxViewDistance: {
        label: "Max view distance (m)",
        description: "Limit of the players' view distance, 500 to 12,000 m.",
      },
      networkViewDistance: {
        label: "Network view distance (m)",
        description:
          "Distance at which the server sends what happens to players, 500 to 5,000 m. Higher = more CPU and bandwidth.",
      },
      bindPort: {
        label: "Game port (UDP)",
        description:
          "2001 by default. Forward it on your router. A second server on this PC needs another port.",
      },
      publicPort: {
        label: "Public port (UDP)",
        description:
          "Port announced to players: the same as the game port, unless your router forwards another one.",
      },
      publicAddress: {
        label: "Public address",
        description:
          'Empty = detected automatically. An IPv4 address, or "local" for a LAN-only server.',
      },
      a2sPort: {
        label: "Query port (UDP)",
        description:
          "17777 by default. Answers Steam queries (server lists): not needed to join.",
      },
      supportedPlatforms: {
        label: "Accepted platforms",
        description:
          "Platforms whose players can join when Crossplay is off. With Crossplay on, leave the game default.",
      },
      modsRequiredByDefault: {
        label: "Mods required by default",
        description:
          "Default: on. Off: the server can start without a mod that failed to download, unless the mod is marked as required in config.json.",
      },
      serverMinGrassDistance: {
        label: "Minimum grass distance (m)",
        description:
          "Forces players to display grass up to this distance, 50 to 150 m. 0 (default) = each player chooses.",
      },
      VONDisableUI: {
        label: "Hide the voice chat interface",
        description:
          "Default: off. Players no longer see who is talking on the radio.",
      },
      VONDisableDirectSpeechUI: {
        label: "Hide the direct speech interface",
        description:
          "Default: off. Players no longer see who is talking near them.",
      },
      fastValidation: {
        label: "Fast validation",
        description:
          "Default: on. Quicker check of the players' files when they join. Keep it on for a public server.",
      },
      aiLimit: {
        label: "AI limit",
        description:
          "Maximum number of active AI characters. -1 (default) = the scenario decides. Some scenarios create their AI without following this limit.",
      },
      disableAI: {
        label: "Disable AI",
        description:
          "Default: off. No AI character on the server, whatever the scenario.",
      },
      joinQueueMaxSize: {
        label: "Queue size",
        description:
          "Players who can wait for a slot when the server is full, 50 at most. 0 (default) = no queue.",
      },
      slotReservationTimeout: {
        label: "Slot reservation (s)",
        description:
          "How long a disconnected player's slot is kept, 5 to 300 seconds. Default: 60.",
      },
      playerSaveTime: {
        label: "Player save interval (s)",
        description:
          "Time between two saves of the players' data. Default: 120.",
      },
      lobbyPlayerSynchronise: {
        label: "Sync the player list",
        description:
          "Default: on. Keeps the player count of the server browser accurate.",
      },
      autoSaveInterval: {
        label: "Auto-save interval (min)",
        description:
          "Time between two saves of the world, 60 minutes at most. Default: 10. 0 = the world is only saved when the server stops.",
      },
      hiveId: {
        label: "Hive ID",
        description:
          "0 to 16383, 0 by default. A save belongs to its hive ID: with another ID, the server starts a new game instead of resuming the current one.",
      },
      disableServerShutdown: {
        label: "Stay on without Bohemia's services",
        description:
          "Default: off. The server doesn't shut down by itself when it loses the connection to Bohemia's services.",
      },
      disableCrashReporter: {
        label: "Don't send crash reports",
        description:
          "Default: off. Crash reports are no longer sent to Bohemia Interactive.",
      },
      disableNavmeshStreaming: {
        label: "Load all AI paths in memory",
        description:
          "Default: off. AI finds its way faster, but the server uses much more RAM (about 1.5 GB more on Everon).",
      },
      bindAddress: {
        label: "Listen address (game)",
        description:
          "Empty (default) = all the addresses of this PC. Otherwise an IPv4 address of this PC: with any other address, the server doesn't start.",
      },
      a2sAddress: {
        label: "Listen address (query)",
        description:
          "0.0.0.0 (default) = all the addresses of this PC. Otherwise an IPv4 address of this PC.",
      },
      launchArguments: {
        label: "Launch arguments",
        description:
          "Added to the server command line, after -config and -profile (set by Nexum).",
      },
    },
  },
};
