// Launch arguments card (every game), imported by i18n/index.ts.
export default {
  launchArgs: {
    known: "Known arguments",
    custom: "Custom arguments",
    customHelper:
      "One argument per line, with its value (e.g. -log). Untick a line to stop sending it without deleting it.",
    noCustom: "No custom arguments.",
    add: "Add an argument",
    newArgument: "Argument",
    send: "Send this argument",
    revert: "Undo the argument changes",
    remove: "Delete the argument",
    value: "Value",
    valueOf: "{{label}} value",
    defaultValue: "Game default: {{value}}",
    errors: {
      empty: "Empty argument: fill it in or delete the line.",
      integer: "Whole number expected.",
      text: "Value without spaces expected.",
      save: "Fix the launch arguments in error before saving.",
    },
    games: {
      palworld: {
        publiclobby: {
          label: "Public lobby (community server)",
          description:
            "The server shows in Palworld's Community tab on every platform and Xbox players can join it. A Lobby ID shows in the logs at startup.",
        },
        performance: {
          label: "Multi-thread performance flags",
          description:
            "According to Palworld's documentation, since v1.0, leaving them out may improve performance.",
        },
        workerThreads: {
          label: "Server worker threads",
          description:
            "Use with the multi-thread performance flags. No documented default.",
        },
        gamedataApi: {
          label: "Game data API",
          description:
            "Adds GET /game-data to the REST API (snapshot of everything in the world). The REST API must also be turned on in the configuration.",
        },
      },
      valheim: {
        saveinterval: {
          label: "Save interval (seconds)",
          description: "Time between two world saves by the game.",
        },
        backups: {
          label: "Number of game backups",
          description:
            "Automatic world backups kept by Valheim (separate from Nexum's).",
        },
        backupshort: {
          label: "First game backup delay (seconds)",
          description: "Time before the first automatic backup.",
        },
        backuplong: {
          label: "Next game backups delay (seconds)",
          description: "Time between the following automatic backups.",
        },
        instanceid: {
          label: "Instance ID",
          description: "Tells apart several servers running on the same PC.",
        },
        nobuildcost: {
          label: "Free building",
          description: "Building costs nothing.",
        },
        playerevents: {
          label: "Player-based events",
          description:
            "Raids follow the progress of the targeted player, not the server's.",
        },
        passivemobs: {
          label: "Passive enemies",
          description: "Enemies don't attack until provoked.",
        },
        nomap: {
          label: "No map",
          description: "Map and minimap turned off for every player.",
        },
      },
      armareforger: {
        maxFPS: {
          label: "Max FPS",
          description:
            "Caps the server's simulation rate. 60 is enough for most servers and saves CPU.",
        },
        logStats: {
          label: "Performance stats in the log (ms)",
          description:
            "Writes the server's FPS, players and AI to the log at this interval (60000 = every minute).",
        },
        freezeCheck: {
          label: "Freeze check (seconds)",
          description:
            "Ends the server (with a crash report) if it stays frozen this long.",
        },
        aiLimit: {
          label: "AI limit",
          description: "Maximum number of AI characters on the server.",
        },
        aiPartialSim: {
          label: "Partial AI simulation",
          description:
            "AI far from every player is simulated less often: lowers CPU use.",
        },
        disableCrashReporter: {
          label: "No crash reporter",
          description: "Doesn't send crash reports to Bohemia Interactive.",
        },
      },
    },
  },
};
