import { closeSync, openSync, readSync, statSync } from "fs";
import { StringDecoder } from "string_decoder";

const POLL_MS = 1000;
// Lignes Unreal Engine : « [2026.10.18-00.36.00:140][  0]LogNet: … » —
// horodatage UTC du moteur retiré, Nexum ajoute le sien (heure locale).
const UE_TIMESTAMP =
  /^\[\d{4}\.\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}:\d{3}\]\[\s*\d+\]/;
// Lignes Enfusion (Arma Reforger) : « 18:28:37.109 ENGINE : … ».
const ENFUSION_TIMESTAMP = /^\d{2}:\d{2}:\d{2}\.\d{3} /;

/**
 * Fichier suivi : chemin fixe, ou recalculé à chaque lecture quand le jeu
 * en crée un nouveau à chaque démarrage (Arma Reforger : dossier
 * `logs_<date>`). Un chemin qui change = nouvelle session, lue depuis le
 * début. null = pas encore de fichier.
 */
export type LogFileSource = string | (() => string | null);

function readChunk(path: string, start: number, length: number): Buffer {
  const buf = Buffer.alloc(length);
  const fd = openSync(path, "r");
  try {
    const read = readSync(fd, buf, 0, length, start);
    return buf.subarray(0, read);
  } finally {
    closeSync(fd);
  }
}

/**
 * Suit un fichier de log écrit par le serveur lui-même, pour les jeux dont
 * stdout est incomplet (Dragonwilds : seulement Display/Warning/Error).
 * Lecture toutes les secondes (pas de fs.watch, peu fiable sous Windows).
 *
 * Nouvelle session détectée quand la 1re ligne change (Unreal l'horodate :
 * « Log file open, 10/17/26 21:12:55 »), quand le fichier rétrécit ou change
 * d'identifiant. ⚠️ Pas d'après l'identifiant seul : Dragonwilds copie
 * l'ancien log dans RSDragonwilds-backup-<date>.log puis vide et réutilise
 * LE MÊME fichier (même identifiant, même date de création).
 */
export class LogFileTailer {
  private timer: NodeJS.Timeout | null = null;
  private path: string | null = null;
  private fileId: bigint | null = null;
  private header: string | null = null;
  private offset = 0;
  private partial = "";
  private decoder = new StringDecoder("utf8");

  constructor(
    private source: LogFileSource,
    private onLine: (line: string) => void,
  ) {}

  private resolvePath(): string | null {
    return typeof this.source === "string" ? this.source : this.source();
  }

  /**
   * Tout ce qui est déjà dans le fichier est ignoré : au lancement, c'est la
   * session précédente (le jeu la remplace en démarrant) ; à l'adoption,
   * c'est ce qui a été écrit avant l'ouverture de Nexum.
   */
  start(): void {
    this.stop(false);
    this.path = this.resolvePath();
    const stats = this.stat();
    this.fileId = stats?.ino ?? null;
    this.offset = stats ? Number(stats.size) : 0;
    this.header = stats ? this.readHeader() : null;
    this.timer = setInterval(() => this.poll(), POLL_MS);
  }

  /** Arrête le suivi après une dernière lecture (lignes écrites avant la sortie). */
  stop(finalRead = true): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (finalRead) {
      this.poll();
      if (this.partial) this.emit(this.partial);
    }
    this.partial = "";
  }

  private stat() {
    if (!this.path) return null;
    try {
      return statSync(this.path, { bigint: true });
    } catch {
      return null;
    }
  }

  /** 1re ligne complète du fichier, "" si elle n'est pas encore écrite. */
  private readHeader(): string {
    if (!this.path) return "";
    try {
      const head = readChunk(this.path, 0, 256).toString("utf8");
      const eol = head.indexOf("\n");
      return eol === -1 ? "" : head.slice(0, eol);
    } catch {
      return "";
    }
  }

  private poll(): void {
    const path = this.resolvePath();
    if (path !== this.path) {
      // Fichier d'une nouvelle session : relu depuis le début.
      this.path = path;
      this.fileId = null;
      this.header = null;
    }
    const stats = this.stat();
    if (!stats || !this.path) return;
    const size = Number(stats.size);
    const header = this.readHeader();
    if (
      stats.ino !== this.fileId ||
      size < this.offset ||
      header !== this.header
    ) {
      this.fileId = stats.ino;
      this.header = header;
      this.offset = 0;
      this.partial = "";
      this.decoder = new StringDecoder("utf8");
    }
    if (size <= this.offset) return;

    let buf: Buffer;
    try {
      buf = readChunk(this.path, this.offset, size - this.offset);
    } catch {
      return;
    }
    const atStart = this.offset === 0;
    this.offset += buf.length;

    let text = this.partial + this.decoder.write(buf);
    if (atStart) text = text.replace(/^﻿/, "");
    const lines = text.split(/\r?\n/);
    this.partial = lines.pop() ?? "";
    lines.forEach((line) => this.emit(line));
  }

  private emit(line: string): void {
    const clean = line
      .replace(UE_TIMESTAMP, "")
      .replace(ENFUSION_TIMESTAMP, "")
      .trimEnd();
    if (clean) this.onLine(clean);
  }
}
