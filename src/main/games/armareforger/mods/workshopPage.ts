import type {
  ArmaReforgerModDependency,
  ArmaReforgerModScenario,
  ArmaReforgerWorkshopMod,
} from "../../../../shared/types";
import { ARMA_REFORGER_WORKSHOP_URL } from "../../../../shared/armaReforgerConfig";
import { AppError, networkError } from "../../../utils/appError";
import { USER_AGENT } from "../../../utils/userAgent";
import { httpsUrl } from "../../../utils/httpsUrl";

// Workshop d'Arma Reforger : Bohemia ne publie pas d'API. Les pages
// publiques (robots.txt « Allow: / ») sont rendues par Next.js et portent
// toutes leurs données dans un JSON `__NEXT_DATA__` (vérifié : fiche d'un
// mod, recherche). Si le site change, seule cette lecture casse : l'ajout
// par ID et la liste locale restent utilisables.
const NEXT_DATA = '<script id="__NEXT_DATA__" type="application/json">';
const TIMEOUT_MS = 10_000;
// Une fiche relue au plus toutes les 10 minutes : la page Mods relit la
// liste à chaque changement de statut du serveur.
const CACHE_MS = 10 * 60_000;

export type JsonRecord = Record<string, unknown>;

const record = (value: unknown): JsonRecord =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonRecord)
    : {};
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const text = (value: unknown): string =>
  typeof value === "string" ? value : "";
const count = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) ? value : 0;

/**
 * `props.pageProps` d'une page du Workshop, null pour une page introuvable
 * (404 : mod inconnu). Réseau → `NETWORK_ERROR`, page sans JSON →
 * `ARMA_REFORGER_WORKSHOP_UNREADABLE`.
 */
export async function fetchWorkshopPage(
  url: string,
): Promise<JsonRecord | null> {
  let response: Response;
  let html: string;
  try {
    response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // Dans le même `try` : le délai couvre aussi la lecture du corps.
    html = await response.text();
  } catch (error) {
    throw networkError(url, (error as Error).cause ?? error);
  }
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new AppError("HTTP_ERROR", {
      host: new URL(url).host,
      status: response.status,
    });
  }
  const start = html.indexOf(NEXT_DATA);
  const end = html.indexOf("</script>", start);
  if (start < 0 || end < 0)
    throw new AppError("ARMA_REFORGER_WORKSHOP_UNREADABLE");
  try {
    const data = JSON.parse(html.slice(start + NEXT_DATA.length, end));
    return record(record(data.props).pageProps);
  } catch {
    throw new AppError("ARMA_REFORGER_WORKSHOP_UNREADABLE");
  }
}

/** Plus petite image de présentation (vignette), en https seulement. */
export function previewUrl(asset: JsonRecord): string | null {
  const preview = record(list(asset.previews)[0]);
  const thumbnails = list(record(preview.thumbnails)["image/jpeg"]);
  const smallest = record(thumbnails.at(-1));
  return httpsUrl(text(smallest.url) || text(preview.url)) ?? null;
}

const toDependency = (value: unknown): ArmaReforgerModDependency => {
  const dependency = record(value);
  const asset = record(dependency.asset);
  return {
    id: text(asset.id).toUpperCase(),
    name: text(asset.name),
    version: text(dependency.version),
    size: count(dependency.totalFileSize),
  };
};

const toScenario = (value: unknown): ArmaReforgerModScenario => {
  const scenario = record(value);
  return { id: text(scenario.gameId), name: text(scenario.name) };
};

function toWorkshopMod(pageProps: JsonRecord): ArmaReforgerWorkshopMod | null {
  const asset = record(pageProps.asset);
  const detail = record(pageProps.assetVersionDetail);
  if (!text(asset.id)) return null;
  return {
    id: text(asset.id).toUpperCase(),
    name: text(asset.name),
    summary: text(asset.summary),
    author: text(record(asset.author).username),
    version: text(asset.currentVersionNumber),
    size: count(asset.currentVersionSize),
    previewUrl: previewUrl(asset),
    versions: list(asset.versions)
      .map((version) => text(record(version).version))
      .filter(Boolean),
    // Liste à plat de toutes les dépendances (vérifié : celles de leurs
    // dépendances y sont aussi) ; le serveur les télécharge seul.
    dependencies: list(detail.dependencies ?? asset.dependencies)
      .map(toDependency)
      .filter((dependency) => dependency.id !== ""),
    scenarios: list(detail.scenarios ?? asset.scenarios)
      .map(toScenario)
      .filter((scenario) => scenario.id !== ""),
  };
}

const cache = new Map<
  string,
  { at: number; mod: ArmaReforgerWorkshopMod | null }
>();

/**
 * Fiche d'un mod, null s'il n'existe pas sur le Workshop. Mise en cache
 * (y compris « introuvable ») pendant 10 minutes.
 */
export async function fetchWorkshopMod(
  id: string,
): Promise<ArmaReforgerWorkshopMod | null> {
  const cached = cache.get(id);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.mod;
  const pageProps = await fetchWorkshopPage(
    `${ARMA_REFORGER_WORKSHOP_URL}/${id}`,
  );
  const mod = pageProps ? toWorkshopMod(pageProps) : null;
  if (pageProps && !mod)
    throw new AppError("ARMA_REFORGER_WORKSHOP_UNREADABLE");
  cache.set(id, { at: Date.now(), mod });
  return mod;
}

/**
 * Fiche déjà lue (même expirée), sans appel réseau. null : mod introuvable
 * sur le Workshop ; undefined : jamais lue.
 */
export const cachedWorkshopMod = (id: string) => cache.get(id)?.mod;
