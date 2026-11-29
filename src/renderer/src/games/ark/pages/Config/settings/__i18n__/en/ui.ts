export default {
  arkConfigTabs: {
    essentials: "Essentials",
    general: "General",
    settings: "Game settings",
    lists: "Lists",
    raw: "Raw files",
  },
  arkEssentials: {
    notice:
      "The most changed settings. They are the same as in Game settings: a change made here shows there right away, and the other way around. A setting left empty keeps the game's value.",
    wildLevel: {
      label: "Max wild creature level",
      description:
        "Writes OverrideOfficialDifficulty (level ÷ 30) and sets DifficultyOffset to 1, per the ARK wiki: 150 as on official servers. Empty: the game's default difficulty.",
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
