import { spawn, ChildProcess, exec } from "child_process";
import { join } from "path";
import { existsSync } from "fs";
import {
  createGracefulShutdown,
  type GracefulShutdown,
} from "./shutdownClient";
import { sendConsoleSignal, type ConsoleSignal } from "./windowsCtrlC";
import { LogFileTailer, type LogFileSource } from "../logs/LogFileTailer";
import {
  createNoiseFilter,
  isBenignStderr,
  type LogNoiseRules,
} from "../logs/logNoise";
import type { LaunchSpec } from "../games/registry";
import type { ServerStatus } from "../../shared/types";
import type { SessionLogSink } from "../logs/SessionLogStore";
import { appError, appErrorLogText } from "../utils/appError";
import { exitText, lt, managerLine } from "../i18n/logStrings";

export interface StopConfig {
  restApiEnabled?: boolean;
  restApiPort?: number;
  adminPassword?: string;
  shutdownWaittime?: number;
  shutdownMessage?: string;
  /** RCON du jeu (ARK : DoExit sauvegarde puis quitte), toujours en local. */
  rcon?: { port: number; password: string };
  /**
   * Pas d'API REST pour ce jeu, mais un arrêt propre reste possible via un
   * signal de console émulé (CTRL+Pause pour Valheim et Enshrouded) plutôt
   * qu'un taskkill direct, qui risque de corrompre la sauvegarde en cours.
   */
  gracefulSignal?: ConsoleSignal;
}

// Délai accordé au process pour sauvegarder et quitter après un CTRL+C émulé
// avant de basculer sur un arrêt forcé.
const GRACEFUL_SIGNAL_TIMEOUT_MS = 30_000;

// Teste l'existence d'un PID sans lancer de processus : le signal 0 ne tue
// rien. EPERM = le process existe mais appartient à un autre utilisateur ou
// tourne en admin. Avant : si.processes(), soit un PowerShell (~1,5 s de CPU)
// à chaque vérification, toutes les 5 s pour un serveur adopté.
function pidExists(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return (err as NodeJS.ErrnoException).code === "EPERM";
  }
}

// Options `?` d'ARK qui portent un mot de passe (arguments perso).
const PASSWORD_OPTION = /([?](?:ServerPassword|ServerAdminPassword)=)[^?]*/gi;

// Masque la valeur qui suit -password, et les mots de passe passés en
// options `?` (ARK), avant d'afficher les args dans les logs (utile pour
// diagnostiquer ce qui est réellement envoyé au process).
function redactArgs(args: string[]): string[] {
  return args.map((arg, index) =>
    args[index - 1] === "-password"
      ? "[hidden]"
      : arg.replace(PASSWORD_OPTION, "$1[hidden]"),
  );
}

export class ServerManager {
  private process: ChildProcess | null = null;
  private adoptedPid: number | null = null;
  private adoptedPollInterval: NodeJS.Timeout | null = null;
  private status: ServerStatus = "stopped";
  private onLog: (line: string) => void = () => {};
  private tailer: LogFileTailer | null = null;
  // Fin anticipée de l'attente d'une annonce d'arrêt (voir hurryStop) ;
  // `hurried` couvre un appel arrivé avant le début de l'attente.
  private skipShutdownWait: (() => void) | null = null;
  private hurried = false;
  /**
   * Démarrage en cours de suivi (démarrage bloqué, `stuckStartWatch.ts`) :
   * prêt quand la ligne « prêt » du jeu passe dans le log. Sans ligne
   * connue, ou serveur adopté : prêt d'office.
   */
  private startup: {
    startedAt: number;
    /** Démarrage d'avant, null au premier (graphe de la RAM). */
    previousStartedAt: number | null;
    ready: boolean;
    readyLine?: RegExp;
  } | null = null;

  /**
   * `sessionLog` : fichier de log persistant, un par session (démarrage →
   * arrêt). Optionnel pour ne pas imposer le disque aux usages sans fichier.
   * `onCrash` : appelé quand le serveur s'arrête seul avec une erreur (lancé
   * ou adopté), session encore ouverte (ce qu'il écrit avec `log()` va dans
   * le fichier de la session plantée). La relance éventuelle est décidée
   * ailleurs (`server/crashRestart.ts`) pour repasser par `startServer`.
   */
  constructor(
    private sessionLog?: SessionLogSink,
    private onCrash?: () => void,
  ) {}

  /** Écrit une ligne dans la console du serveur ET dans son fichier de session. */
  log(line: string): void {
    this.onLog(line);
  }

  /**
   * Compte rendu d'un démarrage que Nexum a tenté seul et qui a échoué
   * (démarrage auto, relance après plantage). Hors session, `log()` ne va
   * dans aucun fichier : le démarrage a été refusé avant d'en ouvrir une, ou
   * la session plantée est déjà close. D'où une courte session à lui, listée
   * sur la page Logs et incluse dans l'export. Sans vider la vue en direct :
   * après un plantage, les lignes qui en donnent la cause restent affichées
   * au-dessus de l'échec de la relance.
   */
  logStartFailure(line: string, onLog: (line: string) => void): void {
    this.logOutsideSession([line], onLog);
  }

  /**
   * Lignes écrites par Nexum pour un serveur qui peut être arrêté (action
   * groupée, échec d'un démarrage) : dans la session en cours s'il tourne,
   * sinon dans une courte session à elles (voir `logStartFailure`).
   */
  logOutsideSession(lines: string[], onLog: (line: string) => void): void {
    if (lines.length === 0) return;
    if (this.status === "running" || this.status === "starting") {
      lines.forEach((line) => this.log(line));
      return;
    }
    const log = this.beginSession(onLog, undefined, false);
    lines.forEach(log);
    this.endSession(false);
  }

  /**
   * Ouvre une nouvelle session de log et renvoie le logger à utiliser. Le
   * fichier reçoit tout ; les lignes techniques du jeu (`noise`) ne sont pas
   * envoyées à l'écran (voir `logs/logNoise.ts`). `clearView` faux : la vue
   * en direct de l'app garde les lignes précédentes.
   */
  private beginSession(
    onLog: (line: string) => void,
    noise?: LogNoiseRules,
    clearView = true,
  ): (line: string) => void {
    this.sessionLog?.begin(clearView);
    const hide = createNoiseFilter(noise);
    const log = (line: string) => {
      const startup = this.startup;
      if (startup && !startup.ready && startup.readyLine?.test(line))
        startup.ready = true;
      this.sessionLog?.line(line);
      if (!hide(line)) onLog(line);
    };
    this.onLog = log;
    return log;
  }

  private endSession(crashed: boolean): void {
    this.stopTailer();
    this.sessionLog?.end(crashed);
  }

  /** Suivi du fichier de log du jeu (`LaunchSpec.logFile`), à la place de stdout. */
  private startTailer(
    logFile: LogFileSource | undefined,
    log: (line: string) => void,
  ): void {
    this.stopTailer();
    if (!logFile) return;
    this.tailer = new LogFileTailer(logFile, log);
    this.tailer.start();
  }

  private stopTailer(): void {
    this.tailer?.stop();
    this.tailer = null;
  }

  private getRunningPid(): number | null {
    return this.process?.pid ?? this.adoptedPid ?? null;
  }

  /**
   * Vrai si le serveur a été lancé par cette instance de Nexum (processus
   * enfant). Il est alors dans le job Windows de Nexum et meurt avec lui : à
   * arrêter proprement avant de quitter (`server/quitGuard.ts`). Un serveur
   * adopté, lui, survit à la fermeture.
   */
  ownsProcess(): boolean {
    return this.process !== null;
  }

  /** Heure du lancement et ligne « prêt » vue ou non ; null s'il ne tourne pas. */
  getStartup(): {
    startedAt: number;
    previousStartedAt: number | null;
    ready: boolean;
  } | null {
    if (!this.getRunningPid() || !this.startup) return null;
    const { startedAt, previousStartedAt, ready } = this.startup;
    return { startedAt, previousStartedAt, ready };
  }

  /** Heure du dernier démarrage, même terminé ; null si jamais démarré. */
  getLastStartedAt(): number | null {
    return this.startup?.startedAt ?? null;
  }

  /** PID du processus racine du serveur (lancé ou adopté), null s'il ne tourne pas. */
  getPid(): number | null {
    return this.getRunningPid();
  }

  /**
   * Reprend un serveur lancé avant l'ouverture de Nexum. Le processus a été
   * identifié par `ServerManagerRegistry.tryAdoptAll` (nom ET dossier du
   * serveur) : avant, ce scan était refait ici sur le nom seul et adoptait le
   * premier processus venu (client du jeu, serveur d'un autre dossier).
   */
  adopt(
    pid: number,
    onLog: (line: string) => void,
    logFile?: LogFileSource,
  ): boolean {
    if (this.process || this.adoptedPid) return false;
    this.adoptedPid = pid;
    this.status = "running";
    this.startup = {
      startedAt: Date.now(),
      previousStartedAt: this.startup?.startedAt ?? null,
      ready: true,
    };
    const log = this.beginSession(onLog);
    log(managerLine(lt().adoptedDetected(pid)));
    log(
      logFile
        ? managerLine(lt().adoptedWithLogFile)
        : managerLine(lt().adoptedNoOutput),
    );
    this.startTailer(logFile, log);
    this.startAdoptedPoll();
    return true;
  }

  private startAdoptedPoll(): void {
    if (this.adoptedPollInterval) clearInterval(this.adoptedPollInterval);
    this.adoptedPollInterval = setInterval(() => {
      if (!this.adoptedPid || pidExists(this.adoptedPid)) return;
      this.onLog(managerLine(lt().adoptedGone(this.adoptedPid)));
      this.adoptedPid = null;
      this.status = this.status === "stopping" ? "stopped" : "crashed";
      this.stopAdoptedPoll();
      const crashed = this.status === "crashed";
      if (crashed) this.onCrash?.();
      this.endSession(crashed);
    }, 5000);
  }

  private stopAdoptedPoll(): void {
    if (this.adoptedPollInterval) {
      clearInterval(this.adoptedPollInterval);
      this.adoptedPollInterval = null;
    }
  }

  private async waitForPidExit(
    pid: number,
    timeoutMs: number,
  ): Promise<boolean> {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (!pidExists(pid)) return true;
      await new Promise((r) => setTimeout(r, 500));
    }
    return false;
  }

  async start(
    serverPath: string,
    spec: LaunchSpec,
    onLog: (line: string) => void,
  ): Promise<{ success: boolean; error?: string }> {
    const { exeName, args, env, logFile, logNoise } = spec;
    if (this.status === "running" || this.status === "starting") {
      return { success: false, error: appError("SERVER_ALREADY_RUNNING") };
    }

    const exe = join(serverPath, exeName);
    if (!existsSync(exe)) {
      return {
        success: false,
        error: appError("SERVER_EXE_NOT_FOUND", {
          exe: exeName,
          path: serverPath,
        }),
      };
    }
    try {
      const refused = spec.prepare?.();
      if (refused) return { success: false, error: refused };
    } catch (err) {
      return { success: false, error: (err as Error).message };
    }

    this.status = "starting";
    this.startup = {
      startedAt: Date.now(),
      previousStartedAt: this.startup?.startedAt ?? null,
      ready: !spec.readyLine,
      readyLine: spec.readyLine,
    };
    // Nouvelle session à chaque démarrage (manuel, planifié, relance auto) :
    // un fichier neuf, et la vue de l'app repart de zéro.
    const log = this.beginSession(onLog, logNoise);
    log(managerLine(lt().starting(exeName)));
    if (args.length > 0) {
      log(managerLine(lt().args(redactArgs(args).join(" "))));
    }

    try {
      this.process = spawn(exe, args, {
        cwd: serverPath,
        detached: false,
        env: { ...process.env, ...env },
        stdio: ["ignore", "pipe", "pipe"],
      });

      this.process.on("spawn", () => {
        if (this.status === "starting") this.status = "running";
        log(managerLine(lt().processStarted));
      });

      // Avec un fichier de log suivi, stdout (incomplet) est lu mais ignoré :
      // un pipe jamais vidé finirait par bloquer le serveur.
      this.startTailer(logFile, log);
      this.process.stdout?.on("data", (data: Buffer) => {
        if (logFile) return;
        const lines = data.toString().split("\n").filter(Boolean);
        lines.forEach((line) => log(line));
      });

      this.process.stderr?.on("data", (data: Buffer) => {
        if (logFile && spec.stderrInLogFile) return;
        const lines = data.toString().split("\n").filter(Boolean);
        // Messages connus que le jeu écrit sur stderr sans que ce soit une
        // erreur (Steam d'un serveur dédié) : sans [ERR], donc pas en rouge.
        lines.forEach((line) =>
          log(
            logNoise && isBenignStderr(logNoise, line) ? line : `[ERR] ${line}`,
          ),
        );
      });

      this.process.on("close", (code) => {
        const wasRunning = this.status === "running";
        // Arrêt demandé par Nexum : 'stopped' quel que soit le code. Lanceur
        // qui sort avec 0 même quand le jeu plante (exitCodeUnreliable) :
        // toute autre fin est un plantage, pour que la relance s'applique.
        const requested = this.status === "stopping";
        const unexplained = !requested && spec.exitCodeUnreliable === true;
        this.status =
          requested || (code === 0 && !unexplained) ? "stopped" : "crashed";
        this.process = null;
        this.stopTailer(); // dernières lignes du jeu avant celle de Nexum
        const crashed = this.status === "crashed";
        log(
          managerLine(
            unexplained && code === 0
              ? lt().launcherExited
              : exitText(code, crashed),
          ),
        );
        // Avant de clore la session : les lignes de la relance auto (ou de
        // son abandon) restent dans le fichier de la session plantée.
        if (wasRunning && crashed) this.onCrash?.();
        this.endSession(crashed);
      });

      this.process.on("error", (err) => {
        this.status = "crashed";
        this.process = null;
        log(managerLine(lt().processError(err.message)));
        this.endSession(true);
      });

      return { success: true };
    } catch (err) {
      this.status = "crashed";
      this.endSession(true);
      return { success: false, error: String(err) };
    }
  }

  /**
   * Annonce, sauvegarde, puis demande d'arrêt. Quand le jeu ne sait pas
   * différer son arrêt (ARK), le délai annoncé est attendu ici : l'attente
   * s'arrête dès la fin du processus (rien à arrêter ensuite) ou sur
   * `hurryStop()` (on quitte Nexum).
   */
  private async stopViaApi(
    graceful: GracefulShutdown,
    waittime: number,
    message: string,
    waitForExit: (timeoutMs: number) => Promise<void>,
    processGone: () => boolean,
  ): Promise<boolean> {
    const { client } = graceful;
    try {
      if (message) {
        await client.announce(message);
        this.onLog(managerLine(lt().announceSent(message)));
      }
      this.onLog(managerLine(lt().saving));
      await client.save();
      this.onLog(managerLine(lt().saved));
      if (graceful.nexumWaitLine && waittime > 0 && !this.hurried) {
        this.onLog(managerLine(graceful.nexumWaitLine(waittime)));
        await Promise.race([
          waitForExit(waittime * 1000),
          new Promise<void>((resolve) => (this.skipShutdownWait = resolve)),
        ]);
        this.skipShutdownWait = null;
        if (processGone()) return true;
      }
      await client.shutdown(graceful.nexumWaitLine ? 0 : waittime);
      this.onLog(managerLine(graceful.sentLine(waittime)));
      return true;
    } catch (err) {
      this.onLog(
        managerLine(
          graceful.unavailableLine(appErrorLogText((err as Error).message)),
        ),
      );
      return false;
    }
  }

  /**
   * Abrège un arrêt en cours : le délai d'annonce attendu par Nexum (ARK)
   * est sauté, l'arrêt est demandé tout de suite. Sans effet sinon.
   */
  hurryStop(): void {
    this.hurried = true;
    this.skipShutdownWait?.();
  }

  /**
   * « Tuer le processus » (Dashboard) : taskkill tout de suite, sans annonce
   * ni sauvegarde, même pendant un arrêt qui ne répond plus. Passe par
   * `stop()` sans config d'arrêt : statut `stopping`, donc la fin n'est pas
   * lue comme un plantage (pas de relance automatique). ⚠️ Pas de
   * `hurryStop()` : un arrêt ARK en attente enverrait alors `DoExit` (début
   * de sauvegarde) juste avant le taskkill ; sans lui, il voit le processus
   * mort et s'arrête là.
   */
  async kill(): Promise<{ success: boolean; error?: string }> {
    return this.stop({});
  }

  private forceKill(pid: number): void {
    if (process.platform === "win32") {
      exec(`taskkill /F /T /PID ${pid}`, (err) => {
        if (err) {
          try {
            this.process?.kill("SIGKILL");
          } catch {}
        }
      });
    } else {
      try {
        process.kill(pid, "SIGKILL");
      } catch {}
    }
  }

  /**
   * Si le process tourne toujours après le délai d'attente accordé, force
   * l'arrêt via taskkill au lieu de rapporter un faux succès qui laisserait
   * le statut bloqué sur "stopping" indéfiniment.
   */
  private async ensureStopped(pid: number): Promise<boolean> {
    if (!pidExists(pid)) return true;
    this.onLog(managerLine(lt().notResponding));
    this.forceKill(pid);
    const timeoutMs = 6000;
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (!pidExists(pid)) break;
      await new Promise((r) => setTimeout(r, 500));
    }
    const alive = pidExists(pid);
    if (!alive) {
      this.adoptedPid = null;
      this.process = null;
      this.status = "stopped";
      this.stopAdoptedPoll();
      this.endSession(false);
    }
    return !alive;
  }

  async stop(cfg?: StopConfig): Promise<{ success: boolean; error?: string }> {
    const pid = this.getRunningPid();
    if (!pid || this.status === "stopped") {
      // Trace du refus (issue #144) : sans elle, un clic sur Arrêter qui ne
      // fait rien ne laisse aucun indice dans les logs.
      this.onLog(managerLine(lt().stopRefused(this.status, pid)));
      return { success: false, error: appError("SERVER_NOT_RUNNING") };
    }

    this.status = "stopping";
    this.hurried = false;
    const adopted = !this.process && this.adoptedPid !== null;
    // Processus lancé par nous : sa fin est connue de façon fiable (événement
    // `close` / exitCode). Ne JAMAIS repasser par la liste des processus dans
    // ce cas : si.processes() peut échouer ou être en retard (appels
    // concurrents du monitoring), ce qui faisait croire à un serveur bloqué et
    // lançait un taskkill /F /T sur un PID déjà terminé — voire réattribué
    // par Windows à un autre programme.
    const child = this.process;
    const childExited = () =>
      child !== null && (child.exitCode !== null || child.signalCode !== null);

    const waitForExit = (timeoutMs: number): Promise<void> => {
      if (child) {
        if (childExited()) return Promise.resolve();
        return new Promise((resolve) => {
          let done = false;
          const finish = () => {
            if (!done) {
              done = true;
              resolve();
            }
          };
          child.once("close", finish);
          setTimeout(finish, timeoutMs);
        });
      }
      return this.waitForPidExit(pid, timeoutMs).then((exited) => {
        if (exited) {
          this.adoptedPid = null;
          this.status = "stopped";
          this.stopAdoptedPoll();
          this.endSession(false);
        }
      });
    };

    const finalize = async (): Promise<{
      success: boolean;
      error?: string;
    }> => {
      if (childExited()) {
        this.status = "stopped";
        return { success: true };
      }
      const stopped = await this.ensureStopped(pid);
      return stopped
        ? { success: true }
        : { success: false, error: appError("SERVER_STOP_TIMEOUT") };
    };

    // Processus déjà terminé : jamais de taskkill sur son PID, que Windows
    // a pu réattribuer (l'attente d'une annonce ARK dure plusieurs minutes).
    const processGone = () => (child ? childExited() : !pidExists(pid));

    const graceful = createGracefulShutdown(cfg);
    if (graceful) {
      const waittime = cfg?.shutdownWaittime ?? 0;
      const message = cfg?.shutdownMessage ?? "";
      const apiOk = await this.stopViaApi(
        graceful,
        waittime,
        message,
        waitForExit,
        processGone,
      );
      const exitTimeout = graceful.exitTimeoutSeconds(waittime);

      if (apiOk && exitTimeout > 0) {
        if (!processGone()) {
          this.onLog(managerLine(lt().waitingGraceful(exitTimeout)));
          await waitForExit(exitTimeout * 1000);
        }
        return finalize();
      }

      if (!apiOk) {
        if (!processGone()) {
          this.onLog(managerLine(lt().forceKill));
          this.forceKill(pid);
          await waitForExit(6000);
        }
        return finalize();
      }
    }

    if (cfg?.gracefulSignal && process.platform === "win32") {
      this.onLog(managerLine(lt().gracefulSignal(cfg.gracefulSignal)));
      await sendConsoleSignal(pid, cfg.gracefulSignal);
      await waitForExit(GRACEFUL_SIGNAL_TIMEOUT_MS);
      return finalize();
    }

    this.onLog(
      adopted ? managerLine(lt().stoppingAdopted) : managerLine(lt().stopping),
    );
    this.forceKill(pid);
    await waitForExit(6000);
    return finalize();
  }

  async restart(
    serverPath: string,
    spec: LaunchSpec,
    onLog: (line: string) => void,
    cfg?: StopConfig,
  ): Promise<{ success: boolean; error?: string }> {
    if (this.getRunningPid()) {
      await this.stop(cfg);
      await new Promise((r) => setTimeout(r, 1500));
    }
    return this.start(serverPath, spec, onLog);
  }

  getStatus(): ServerStatus {
    return this.status;
  }
}
