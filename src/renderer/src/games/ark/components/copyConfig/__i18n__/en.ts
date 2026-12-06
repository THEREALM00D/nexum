export default {
  arkCopy: {
    title: "Copy to other servers",
    noOther: "No other ARK server.",
    intro:
      'Copies the mods and settings of "{{server}}" once. Each server stays independent afterwards. The name, passwords, RCON, ports, map, extra arguments and world are never copied.',
    unsaved: "Some configuration changes aren't saved: they won't be copied.",
    targets: "Servers to fill",
    targetRunning: "online: stop it to copy to it",
    what: "What to copy",
    changes: "What will change",
    choose: "Choose at least one server and one thing to copy.",
    previewFailed: "No preview available.",
    parts: {
      mods: {
        label: "Mods",
        helper: "The list, its order, passive and disabled mods.",
      },
      settings: {
        label: "Game settings and lists",
        helper:
          "GameUserSettings.ini and Game.ini: the target becomes identical. A setting this server doesn't have goes back to the game default.",
      },
      modSettings: {
        label: "Mod settings",
        helper:
          "Mod sections of these two files. Those only the target has are kept.",
      },
      launchOptions: {
        label: "Launch options",
        helper: "With the player limit and BattlEye, without the cluster.",
      },
      cluster: {
        label: "Cluster",
        helper: "ID, folder and transfer filter.",
      },
    },
    modsMode: {
      add: "Add the missing mods",
      replace: "Replace the whole list",
    },
    preview: {
      addedMods_one: "{{count}} mod added: {{list}}",
      addedMods_other: "{{count}} mods added: {{list}}",
      modsOrder: "Order or state of the existing mods changed",
      removedMods_one:
        "{{count}} mod removed: {{list}}. The world will lose what it added.",
      removedMods_other:
        "{{count}} mods removed: {{list}}. The world will lose what they added.",
      settings_one: "{{count}} setting changed: {{list}}",
      settings_other: "{{count}} settings changed: {{list}}",
      resetSettings_one:
        "{{count}} setting removed, back to the game default: {{list}}",
      resetSettings_other:
        "{{count}} settings removed, back to the game default: {{list}}",
      modSettings_one: "Settings of one mod changed: {{list}}",
      modSettings_other: "Settings of {{count}} mods changed: {{list}}",
      options_one: "{{count}} launch option changed: {{list}}",
      options_other: "{{count}} launch options changed: {{list}}",
      moddedMap:
        "This server is on the modded map {{map}}: without its mod it can no longer load it.",
      platformDiffers:
        "The copied server doesn't accept every platform, this one does: a PC-only mod would prevent it from starting. Copy the launch options too.",
      unchanged: "Nothing to change",
      sharedConfig:
        "Same folder as the copied server: they already use the same settings files.",
      alsoChanged_one:
        'The settings of "{{list}}" will change too: it uses the same files.',
      alsoChanged_other:
        "The settings of these servers will change too, they use the same files: {{list}}",
    },
    result: {
      copied: "{{server}}: copied",
      failed: "{{server}}: {{reason}}",
    },
    removedTotal_one: "{{count}} mod will be removed",
    removedTotal_other: "{{count}} mods will be removed",
    copy_one: "Copy to {{count}} server",
    copy_other: "Copy to {{count}} servers",
    cancel: "Cancel",
    close: "Close",
  },
};
