import { createWriteStream, mkdirSync, unlinkSync, type WriteStream } from "fs";
import https from "https";
import { dirname } from "path";
import { pipeline } from "stream";
import { AppError, networkError } from "../../utils/appError";

// Même limite que les lectures d'API (`ModRegistryClient.fetchJson`).
const MAX_REDIRECTS = 5;

/** Supprime le fichier une fois son descripteur fermé (sinon Windows le garde). */
function removeWhenClosed(output: WriteStream, destinationPath: string): void {
  const remove = () => {
    try {
      unlinkSync(destinationPath);
    } catch {
      // déjà absent
    }
  };
  if (output.closed) remove();
  else output.once("close", remove);
}

interface Hop {
  /** Adresse telle que reçue : `download_url` de l'API ou `Location`. */
  url: string;
  /** Adresse de la réponse qui redirige : base d'une `Location` relative. */
  from?: URL;
  /** Statut de cette réponse, pour le message d'une `Location` illisible. */
  status?: number;
}

function download(
  hop: Hop,
  destinationPath: string,
  onProgress: (percent?: number) => void,
  redirects: number,
): Promise<void> {
  if (redirects > MAX_REDIRECTS)
    return Promise.reject(new AppError("TOO_MANY_REDIRECTS"));
  // Lue ici, dans la promesse : une `Location` illisible levée dans le
  // callback d'`https.get` n'était rattrapée par rien (erreur du main,
  // installation bloquée sur « Téléchargement »).
  let target: URL;
  try {
    target = new URL(hop.url, hop.from);
  } catch {
    return Promise.reject(
      new AppError("INVALID_RESPONSE", {
        host: hop.from?.host ?? hop.url,
        status: hop.status ?? "—",
      }),
    );
  }
  if (target.protocol !== "https:")
    return Promise.reject(
      new AppError("MOD_DOWNLOAD_NOT_HTTPS", { host: target.host }),
    );

  return new Promise((resolve, reject) => {
    const request = https.get(target, (response) => {
      const status = response.statusCode ?? 0;
      // Suivre les redirections (CDN du registre).
      if (status >= 300 && status < 400 && response.headers.location) {
        response.resume();
        const next = { url: response.headers.location, from: target, status };
        download(next, destinationPath, onProgress, redirects + 1)
          .then(resolve)
          .catch(reject);
        return;
      }
      // ⚠️ Sans ce test, la page d'erreur (404 HTML d'un code inexistant)
      // était enregistrée comme ZIP et l'échec n'arrivait qu'à l'extraction
      if (status >= 400) {
        response.resume();
        reject(new AppError("HTTP_ERROR", { host: target.host, status }));
        return;
      }

      // Fichier créé seulement pour la réponse finale : ouvert avant une
      // redirection, sa suppression (asynchrone) effaçait celui de la
      // requête suivante, écrit au même chemin.
      let output: WriteStream;
      try {
        mkdirSync(dirname(destinationPath), { recursive: true });
        output = createWriteStream(destinationPath);
      } catch (error) {
        response.resume();
        reject(error);
        return;
      }

      const total = parseInt(response.headers["content-length"] ?? "0", 10);
      let received = 0;
      let lastPercent = 0;
      // Taille inconnue : étape affichée sans pourcentage.
      onProgress(total > 0 ? 0 : undefined);
      response.on("data", (chunk: Buffer) => {
        received += chunk.length;
        if (total > 0) {
          const percent = Math.floor((received / total) * 100);
          if (percent !== lastPercent) {
            lastPercent = percent;
            onProgress(percent);
          }
        }
      });

      // `pipeline`, pas `pipe` : une connexion coupée en cours de route
      // n'émet aucune erreur avec `pipe`, et l'installation restait bloquée.
      pipeline(response, output, (error) => {
        if (!error) {
          resolve();
          return;
        }
        removeWhenClosed(output, destinationPath);
        reject(networkError(target, error));
      });
    });

    // Avant la réponse : aucun fichier créé. Après : `pipeline` s'en charge.
    request.on("error", (error) => reject(networkError(target, error)));

    request.setTimeout(60000, () => {
      reject(new AppError("DOWNLOAD_TIMEOUT"));
      request.destroy();
    });
  });
}

/**
 * Télécharge l'archive d'un mod (ou de BepInEx) dans `destinationPath`.
 * ⚠️ `https:` seulement, redirections comprises : un mod est du code exécuté
 * par le serveur, un téléchargement en clair pourrait être remplacé sur le
 * réseau. L'URL vient de l'API du registre (`download_url`).
 */
export function downloadModFile(
  url: string,
  destinationPath: string,
  /** Pourcentage reçu (`undefined` tant que la taille est inconnue). */
  onProgress: (percent?: number) => void,
): Promise<void> {
  return download({ url }, destinationPath, onProgress, 0);
}
