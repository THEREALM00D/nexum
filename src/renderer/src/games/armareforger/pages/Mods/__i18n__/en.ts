export default {
  armaReforgerMods: {
    title: "Mods",
    subtitle:
      "The server's Arma Reforger Workshop mods. The server downloads and updates them itself at startup, along with their dependencies.",
    hint: "Players download the same mods when they join the server. A disabled mod is removed from config.json but stays in this list. Scenarios from active mods show up in the Configuration page.",
    hintShow: "Reminder: downloads, disabling and scenarios",
    hintHide: "Hide the reminder",
    add: {
      label: "Mod ID or link",
      help: "The ID (16 characters) or the address of the mod's Workshop page, reforger.armaplatform.com/workshop/…",
    },
    notices: {
      running:
        "The server is running: changes on this page apply at the next start.",
      workshopIncomplete:
        "The Workshop did not answer for every mod: their dependencies and available versions are not shown.",
      retry: "Retry",
      missingScenario:
        "The selected scenario ({{scenario}}) does not come from any active mod: the server will refuse to start. Enable its mod again or pick another scenario in the Configuration page.",
      openConfig: "Configuration",
    },
    tabs: {
      list: "Server list",
      browse: "Browse the Workshop",
      settings: "Mod settings",
      files: "Mod files",
    },
    settings: {
      notice:
        "Settings that some mods, such as ACE or WCS, read from config.json (missionHeader block). Copy the template from the mod's documentation and keep all its keys: a missing key may be 0 instead of its default value. The game ignores a misspelled key without reporting it.",
      empty:
        "No mod settings. Add a template copied from a mod's documentation, or write the JSON here.",
      save: "Save",
      saved: "Mod settings saved",
      changedOnDisk:
        "The mod settings changed in config.json since they were read: nothing was written. Cancel your changes to read them again, then redo them.",
      unreadable:
        "config.json can't be read: the mod settings can't be shown. Fix the file, then retry.",
      fileDuplicate:
        "config.json contains “{{key}}” twice in the same block (line {{line}}): Nexum only reads the last value, and the other one will be lost on the next save. If you need it, copy it from the file first.",
      template: {
        open: "Add a template",
        title: "Add a settings template",
        help: "Paste the template as it is in the mod's documentation. Nexum adds it to the settings already there; for the same key, the template's value replaces the old one. Nothing is saved until you click Save.",
        label: "Template (JSON)",
        add: "Add",
      },
      errors: {
        syntax:
          "Line {{line}}: invalid JSON. Check this line and the end of the previous one (comma, quote or brace).",
        syntaxUnknownLine: "Invalid JSON: check the commas, quotes and braces.",
        duplicate:
          "Line {{line}}: “{{key}}” is already in the same block, one of the two values would be lost. Merge them into one.",
        wholeFile:
          "This text contains a “game” or “gameProperties” block from config.json: keep only the content of missionHeader here. To take settings from that block, use “Add a template”.",
        noHeader:
          "This config.json has no missionHeader block: there are no mod settings to take from it.",
      },
    },
    files: {
      hint: "Some mods keep their settings in their own file, in the server's profile\\profile folder. Nexum lists the JSON files it contains, except game saves. Stop the server to change them.",
      hintShow: "Reminder: where these files come from",
      hintHide: "Hide the reminder",
      empty:
        "No settings file yet. Mods that use one usually create it the first time the server starts with them.",
      search: "Search a file…",
      noMatch: "No file matches this search.",
      refresh: "Refresh the list",
      openFolder: "Open the folder",
      edit: "Edit",
      format: "Format",
      formatHint: "One setting per line. The values don't change.",
      locked:
        "The server is running: you can read this file, but not save it. A mod can rewrite its file while the server runs. Stop the server to make changes.",
      close: "Close",
      save: "Save",
      saved: "{{name}} saved",
    },
    list: {
      empty: "No mod. Add a mod with its ID or link, or from the Browse tab.",
      search: "Search (name, author or ID)",
      count_one: "{{count}} mod",
      count_other: "{{count}} mods",
      countDisabled_one: "{{count}} disabled",
      countDisabled_other: "{{count}} disabled",
      countFiltered: "{{shown}} of {{total}}",
      noMatch: "No mod in the list matches this search.",
      by: "by {{author}}",
      id: "ID {{id}}",
      downloaded: "downloaded: {{version}}",
      notDownloaded: "not downloaded yet",
      enabled: "Enabled: loaded by the server",
      disabled: "Disabled: removed from config.json, kept in the list",
      version: "Version",
      latest: "Latest ({{version}})",
      latestUnknown: "Latest",
      versionHint:
        "Pinning a version stops updates, but an old version may no longer work with the updated game: the server then refuses to start. “Latest”: the server updates the mod at every start.",
      updateAvailable: "{{version}} available",
      updateAvailableHint:
        "A newer version is on the Workshop. Choose “Latest” to get it.",
      updateAtStart: "Updates at startup",
      updateAtStartHint:
        "The server downloaded version {{downloaded}}; it will get {{version}} at the next start.",
      dependencies_one: "{{count}} dependency · {{size}}",
      dependencies_other: "{{count}} dependencies · {{size}}",
      dependenciesHint:
        "Downloaded by the server along with the mod. No need to add them to the list.",
      scenarios_one: "{{count}} scenario",
      scenarios_other: "{{count}} scenarios",
      noWorkshop: "Workshop page unavailable",
      notOnWorkshop: "Not on the Workshop",
      notOnWorkshopHint:
        "This mod does not exist on the Workshop, or no longer does: the server may refuse to start. Disable it or remove it from the list.",
      open: "Open on the Workshop",
      remove: "Remove from the list",
    },
    downloaded: {
      hint: "The server keeps the files of a mod removed from the list, or installed before Nexum. They are not loaded.",
      add: "Add",
      titleWithSize_one:
        "Downloaded by the server, not in the list · {{count}} mod · {{size}}",
      titleWithSize_other:
        "Downloaded by the server, not in the list · {{count}} mods · {{size}}",
    },
    cleanup: {
      open: "Clean the mods folder",
      title: "Clean the mods folder?",
      notListed_one: "{{count}} mod not in the list",
      notListed_other: "{{count}} mods not in the list",
      notListedHint_one:
        "{{names}}. If it comes back to the list, the server downloads it again at startup.",
      notListedHint_other:
        "{{names}}. If one comes back to the list, the server downloads it again at startup.",
      nothing:
        "Nothing to delete: every downloaded mod is used (list, disabled mods, dependencies, other servers in the same folder).",
      safe: "Only the files downloaded in profile\\addons. Game saves are not touched.",
      stopFirst: "Stop the server to clean up: it uses these files.",
    },
    browse: {
      search: "Search for a mod…",
      sort: "Sort by",
      sorts: {
        subscribers: "Most subscribers",
        popularity: "Popularity",
        newest: "Newest",
      },
      category: "Category",
      allCategories: "All categories",
      categories: {
        VEHICLES: "Vehicles",
        WEAPONS: "Weapons",
        STRUCTURES: "Structures",
        CHARACTERS: "Characters",
        ANIMALS: "Animals",
        VEGETATION: "Vegetation",
        PROPS: "Props",
        COMPOSITIONS: "Compositions",
        SCENARIOS_SP: "Singleplayer scenarios",
        SCENARIOS_MP: "Multiplayer scenarios",
        TERRAINS: "Terrains",
        SYSTEMS: "Systems",
        EFFECTS: "Effects",
        MISC: "Misc",
      },
      shortSearchHint:
        "“{{search}}” is also found in mod IDs, and those unrelated mods come first. Add a word to narrow the search, for example “ace medical”.",
      rating: "{{percent}} positive ({{ratings}})",
      subscribers_one: "{{formatted}} subscriber",
      subscribers_other: "{{formatted}} subscribers",
      add: "Add",
      added: "Added",
      retry: "Retry",
    },
  },
};
