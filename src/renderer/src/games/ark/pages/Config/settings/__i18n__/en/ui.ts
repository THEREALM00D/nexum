export default {
  arkConfigTabs: {
    essentials: "Essentials",
    settings: "Game settings",
    lists: "Lists",
    raw: "Raw files",
  },
  arkEssentials: {
    notice:
      "Name, passwords, PvE and RCON are written to GameUserSettings.ini; the rest goes on the command line. Launch options are also in Game settings: a change made here shows there right away, and one Save counts everything.",
    groups: {
      access: "Access and administration",
      advanced: "Advanced",
      server: "Server",
      ports: "Ports",
      creatures: "Creatures",
      cluster: "Cluster",
    },
    sharedFolder: {
      warning_one:
        "{{servers}} also uses {{folder}} in this install: these servers share their config and world. Give each one its own data folder.",
      warning_other:
        "{{servers}} also use {{folder}} in this install: these servers share their config and world. Give each one its own data folder.",
      newFolder:
        "A new folder takes over the current config (name, passwords, settings) but starts a new world: the old one stays in {{folder}}. To keep it, copy its SavedArks folder into the new one before starting.",
      use: "Use {{folder}}",
    },
    cluster: {
      enable: "Enable the cluster",
      enableHelper:
        "Servers with the same cluster ID share survivor, creature and item transfers. An ID is created when you enable it: copy it to the other servers.",
      generate: "Generate",
      customDir: "Custom cluster folder",
      customDirHelper:
        "Shared transfer folder, the same for every server of the cluster. Path without spaces (command line).",
    },
  },
  arkRawUi: {
    notice:
      "The file as it is, for what the other tabs don't cover (other lists, mod sections). The previous file is kept as .backup on every save.",
    saved: "File saved",
    changedOnDisk:
      "The file changed since it was read (saved from another tab): nothing was written. Discard your changes to read it again, then redo them.",
    empty: "Empty file: the server creates it at its first start.",
  },
  arkSettingsUi: {
    notice:
      "A setting left empty keeps the game's default value and isn't written to the files. Changes apply at the server's next start.",
    search: "Search a setting (name, description or key)…",
    noResults: 'No setting matches "{{query}}".',
    defaultValue: "Default: {{value}}",
    defaultUnknown: "Game default",
    defaultOption: "Default ({{value}})",
    reset: "Back to the default value",
    save: "Save",
    saveCount: "Save ({{count}})",
    saved: "Settings saved",
    discard: "Discard changes",
    count: "{{count}} setting",
    count_other: "{{count}} settings",
    sources: {
      gus: "GameUserSettings.ini",
      game: "Game.ini",
      cli: "Command line",
    },
    fileFilter: {
      label: "File",
      all: "All",
    },
    modGroup: "Mod: [{{section}}] ({{file}})",
    modHint:
      "Settings written by this mod (or map) in the file, unknown to Nexum: the value is kept as is, without checks. The mod documentation says what each key expects.",
    otherHint:
      "Settings found in the files but unknown to Nexum (added by a game update or by hand). They are kept as they are.",
    groups: {
      rates: "Rates and difficulty",
      players: "Players",
      creatures: "Creatures",
      breeding: "Breeding",
      structures: "Structures",
      rules: "PvP and PvE",
      tribes: "Tribes and alliances",
      world: "World, day and night",
      crafting: "Crafting and engrams",
      transfers: "Transfers (cluster)",
      features: "Cryopods, bunkers and outposts",
      admin: "Administration",
      interface: "Interface and chat",
      launch: "Launch options",
      other: "Other settings",
    },
  },
};
