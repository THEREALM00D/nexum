import type {
  ArmaReforgerModSearchPage,
  ArmaReforgerModSearchParams,
  ArmaReforgerModSearchResult,
} from "../../../../shared/types";
import { ARMA_REFORGER_WORKSHOP_URL } from "../../../../shared/armaReforgerConfig";
import { AppError } from "../../../utils/appError";
import { fetchWorkshopPage, previewUrl, type JsonRecord } from "./workshopPage";

// Page de recherche du Workshop : 16 mods par page (`page` à partir de 1).
// Tris vérifiés : `subscribers`, `popularity` (par défaut) et `newest` ; une
// valeur inconnue renvoie l'ordre par défaut.
const SEARCH_PAGE_SIZE = 16;

function toSearchResult(row: JsonRecord): ArmaReforgerModSearchResult {
  const author = row.author as JsonRecord | undefined;
  return {
    id: String(row.id ?? "").toUpperCase(),
    name: String(row.name ?? ""),
    summary: String(row.summary ?? ""),
    author: String(author?.username ?? ""),
    version: String(row.currentVersionNumber ?? ""),
    size: Number(row.currentVersionSize) || 0,
    previewUrl: previewUrl(row),
    subscribers: Number(row.subscriberCount) || 0,
    rating: Number(row.averageRating) || 0,
    ratingCount: Number(row.ratingCount) || 0,
  };
}

/**
 * Une page de résultats, `pageIndex` à partir de 0. Ne pas la déduire du nombre
 * de mods affichés : triées par abonnés, deux pages se recoupent (ordre
 * quelconque à égalité) et la même page serait relue sans fin.
 */
export async function searchWorkshop(
  params: ArmaReforgerModSearchParams,
  pageIndex: number,
): Promise<ArmaReforgerModSearchPage> {
  const url = new URL(ARMA_REFORGER_WORKSHOP_URL);
  const search = params.search.trim();
  if (search) url.searchParams.set("search", search);
  url.searchParams.set("sort", params.sort);
  if (params.category) url.searchParams.set("tags", params.category);
  url.searchParams.set("page", String(pageIndex + 1));
  const pageProps = await fetchWorkshopPage(url.toString());
  const assets = pageProps?.assets as JsonRecord | undefined;
  if (!assets || !Array.isArray(assets.rows)) {
    throw new AppError("ARMA_REFORGER_WORKSHOP_UNREADABLE");
  }
  const total = Number(assets.count) || 0;
  return {
    mods: (assets.rows as JsonRecord[])
      .map(toSearchResult)
      .filter((mod) => mod.id !== ""),
    total,
    isLastPage: (pageIndex + 1) * SEARCH_PAGE_SIZE >= total,
  };
}
