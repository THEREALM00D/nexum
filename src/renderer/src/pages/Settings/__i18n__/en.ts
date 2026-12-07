export default {
  settings: {
    title: "Settings",
    subtitle:
      "App settings. Settings for a specific server are in its dialog, on the Servers page.",
    startup: {
      title: "Startup",
      description:
        'To have your servers come back on their own after a PC restart, turn this on and check "Start automatically" in each server\'s dialog (Servers page).',
      launchAtLogin: {
        label: "Launch Nexum when Windows starts",
        helper:
          'Nexum starts in the background (icon near the clock, or minimized in the taskbar), then starts the servers marked "Start automatically".',
        unsupported:
          "Only available in the installed app (not in development mode or QA builds).",
        on: "Nexum will launch when Windows starts",
        off: "Nexum will no longer launch when Windows starts",
      },
      closeToTray: {
        label: "Keep Nexum running in the notification area when closed",
        helper:
          "Closing the window keeps Nexum near the clock, so scheduled backups and restarts keep running. Right-click the icon to control your servers or quit.",
        unsupported:
          "Installed app only: in development mode and QA builds, closing the window quits Nexum.",
        on: "Closing the window will keep Nexum in the notification area",
        off: "Closing the window will quit Nexum",
      },
    },
    language: { title: "Language" },
    updates: {
      title: "Updates",
      beta: {
        label: "Get beta versions",
        helper:
          "Try new features before everyone else. A beta may contain bugs: back up your worlds and report issues on Discord. If you turn this off, you stay on the installed beta until the next stable version.",
        on: "Beta versions will be offered to you",
        off: "Only stable versions will be offered to you",
      },
    },
    transfer: {
      title: "Move to another PC",
      description:
        "Take your servers and their Nexum settings to another PC. To also take a server's world and game configuration: Servers page, the server's “⋯” menu.",
      exportButton: "Export settings",
      importButton: "Import settings",
      exportDescription:
        "A file with your servers and their Nexum settings (launch, backups, scheduled restart, auto-start and auto-restart), the app settings and your custom firewall rules. Without the game files, worlds or backups.",
      servers: "Servers",
      serversHelper:
        "Each server is added to the list, never in place of an existing one. Check its folders on this PC.",
      noServers: "No server in this file.",
      appSettings: "App settings",
      appSettingsHelper:
        "Language, notification area, beta versions, launch at Windows startup.",
      firewall: "Custom firewall rules ({{count}})",
      firewallHelper: "Added to the list on the Network page.",
      applyFirewall: "Also create them in the Windows firewall",
      applyFirewallHelper: "Windows will ask for permission, once.",
      done: "Import complete: {{count}} server added.",
      done_other: "Import complete: {{count}} servers added.",
      firewallFailed:
        "The firewall rules weren't created in Windows ({{error}}). Create them from the Network page.",
    },
    help: {
      title: "Help & about",
      docs: "Documentation",
      bug: "Report a bug",
      privacy: "Privacy",
      license:
        "Nexum is free and open-source software, licensed under GPL-3.0. No telemetry, no account.",
    },
  },
};
