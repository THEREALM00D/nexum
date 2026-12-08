export default {
  install: {
    title: "Installation",
    subtitle: "Install or update the {{game}} server via SteamCMD",
    steamcmd: {
      label: "SteamCMD",
      installed: "Installed",
      notInstalled: "Not installed",
      statusOk: "OK",
      statusMissing: "Missing",
      install: "Install SteamCMD",
    },
    folder: {
      title: "Installation folder",
      installGame: "Install {{game}}",
      installing: "Installing...",
      update: "Update",
    },
    update: {
      title: "Update available?",
      installedBuild: "Installed build: {{build}}",
      check: "Check",
      checking: "Connecting to Steam...",
      upToDate: "The server is up to date.",
      cannotRead:
        "Unable to read the installed build — is the server properly installed in this folder?",
      available: "Update available",
      availableWithBuild: "Update available (build {{build}}).",
    },
    verify: {
      button: "Verify files",
      verifying: "Verifying…",
      stopFirst: "Stop the server to verify its files.",
      intact: "Files verified: all files are intact.",
      repaired_one:
        "Files verified: {{count}} damaged file downloaded again ({{size}}). The server is ready.",
      repaired_other:
        "Files verified: {{count}} damaged files downloaded again ({{size}}). The server is ready.",
    },
    launchArgs: {
      title: "Launch arguments",
      saved: "Launch arguments saved. Restart the server to apply.",
    },
    progress: "Progress",
  },
};
