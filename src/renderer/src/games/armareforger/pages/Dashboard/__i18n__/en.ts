export default {
  armaReforgerDashboard: {
    startupReadyHint:
      'No "Entered online game state" line in the log (usually under a minute). Counts toward the 3 restarts after a crash.',
    noServerPath: "No path configured",
    rconWarning:
      "RCON is off: Nexum can't see who is connected. Turned on here, it can only be reached from this PC and only lets Nexum read the player list.",
    enableRcon: "Enable RCON",
    stopFirst: "Stop the server to enable it.",
    rconEnabled: "RCON enabled: it takes effect on the next start.",
    playersNeedRcon: "Turn RCON on to see who is connected.",
    info: "Stopping is clean: the server saves the game before shutting down, and picks it up again on the next start. Nexum tracks players through RCON; kicking and banning are done in game (#login with the admin password). Players find the server by its name in the game's server browser, or with the Direct Join code shown in the Join card.",
  },
};
