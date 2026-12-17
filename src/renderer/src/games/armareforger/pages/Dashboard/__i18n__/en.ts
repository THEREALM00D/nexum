export default {
  armaReforgerDashboard: {
    startupReadyHint:
      'No "Entered online game state" line in the log (usually under a minute). Counts toward the 3 restarts after a crash.',
    noServerPath: "No path configured",
    noApi:
      "Nexum doesn't talk to the Arma Reforger admin console (RCON) yet: no player list, kicking and banning are done in game (#login with the admin password). Stopping is clean: the server saves the game before shutting down, and picks it up again on the next start. Players find the server by its name in the game's server browser, or with the Direct Join code shown in the Join card.",
  },
};
