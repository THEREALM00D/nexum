export default {
  armaReforgerConfig: {
    title: "Configuration",
    subtitle: "config.json + launch arguments",
    notice:
      "Changes apply on the next server start. The server checks config.json at startup and refuses to start on any invalid value: Nexum checks the same rules before saving. Mods are managed in the Mods page; the RCON console is kept as it is in the file.",
    groups: {
      server: "Server",
      access: "Passwords and admins",
      gameplay: "Game",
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
        description: "Asked of players to join. Empty = open to everyone.",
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
      launchArguments: {
        label: "Launch arguments",
        description:
          "Added to the server command line, after -config and -profile (set by Nexum).",
      },
    },
  },
};
