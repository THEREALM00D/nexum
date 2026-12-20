import type { GamePlugin } from "../types";
import Dashboard from "./pages/Dashboard/Dashboard";
import Config from "./pages/Config/Config";
import Logs from "./pages/Logs/Logs";
import Network from "./pages/Network/Network";
import Backup from "./pages/Backup/Backup";
import Schedule from "./pages/Schedule/Schedule";
import Mods from "./pages/Mods/Mods";
import Players from "../../components/players/Players";
import dashboardFr from "./pages/Dashboard/__i18n__/fr";
import dashboardEn from "./pages/Dashboard/__i18n__/en";
import configFr from "./pages/Config/__i18n__/fr";
import configEn from "./pages/Config/__i18n__/en";
import networkFr from "./pages/Network/__i18n__/fr";
import networkEn from "./pages/Network/__i18n__/en";
import firewallFr from "../../components/firewall/__i18n__/fr";
import firewallEn from "../../components/firewall/__i18n__/en";
import backupFr from "./pages/Backup/__i18n__/fr";
import backupEn from "./pages/Backup/__i18n__/en";
import scheduleFr from "./pages/Schedule/__i18n__/fr";
import scheduleEn from "./pages/Schedule/__i18n__/en";
import modsFr from "./pages/Mods/__i18n__/fr";
import modsEn from "./pages/Mods/__i18n__/en";
import configPageFr from "../../components/config/__i18n__/fr";
import configPageEn from "../../components/config/__i18n__/en";
import logsFr from "../../components/server/__i18n__/fr";
import logsEn from "../../components/server/__i18n__/en";
import playersFr from "../../components/players/__i18n__/fr";
import playersEn from "../../components/players/__i18n__/en";
import modBrowseFr from "../../components/mods/__i18n__/fr";
import modBrowseEn from "../../components/mods/__i18n__/en";

// Joueurs : `#players` en RCON BattlEye
// (src/main/games/armareforger/ArmaReforgerRconClient.ts).
// Mods : Workshop d'Arma Reforger, téléchargés par le serveur lui-même.
// Mesuré sur une vraie install : ~2,1 Go de RAM au repos, 12 Go de
// disque, plus la place des mods et des sauvegardes.
export const armaReforgerPlugin: GamePlugin = {
  id: "armareforger",
  supportedPages: [
    "dashboard",
    "install",
    "config",
    "mods",
    "players",
    "logs",
    "network",
    "backup",
    "schedule",
  ],
  pages: {
    dashboard: Dashboard,
    config: Config,
    mods: Mods,
    players: Players,
    logs: Logs,
    network: Network,
    backup: Backup,
    schedule: Schedule,
  },
  requirements: { ramGb: 4, diskGb: 20 },
  startupReadyHintKey: "armaReforgerDashboard.startupReadyHint",
  i18n: {
    fr: {
      ...dashboardFr,
      ...configFr,
      ...configPageFr,
      ...logsFr,
      ...networkFr,
      ...firewallFr,
      ...backupFr,
      ...scheduleFr,
      ...modsFr,
      ...modBrowseFr,
      ...playersFr,
    },
    en: {
      ...dashboardEn,
      ...configEn,
      ...configPageEn,
      ...logsEn,
      ...networkEn,
      ...firewallEn,
      ...backupEn,
      ...scheduleEn,
      ...modsEn,
      ...modBrowseEn,
      ...playersEn,
    },
  },
};
