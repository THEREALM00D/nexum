import type {
  ArmaReforgerModSearchPage,
  ArmaReforgerModSearchParams,
  ArmaReforgerModSearchResult,
} from "../../../../shared/types";
import { ARMA_REFORGER_WORKSHOP_URL } from "../../../../shared/armaReforgerConfig";
import { AppError } from "../../../utils/appError";
import { fetchWorkshopPage, previewUrl, type JsonRecord } from "./workshopPage";

// Page de recherche du Workshop : 16 mods par page (`page` à partir de 1).
// Tris vérifiés : `popularity` (par défaut) et `newest` ; `subscribers` et
// `updated` renvoient l'ordre par défaut.
export const SEARCH_PAGE_SIZE = 16;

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
  };
}

/** Une page de résultats, à partir du nombre de mods déjà affichés. */
export async function searchWorkshop(
  params: ArmaReforgerModSearchParams,
  offset: number,
): Promise<ArmaReforgerModSearchPage> {
  const url = new URL(ARMA_REFORGER_WORKSHOP_URL);
  const search = params.search.trim();
  if (search) url.searchParams.set("search", search);
  url.searchParams.set("sort", params.sort);
  // `offset` = mods affichés, sans les doublons d'une liste qui a bougé entre
  // deux pages : arrondi au-dessus, sinon la même page serait relue sans fin.
  url.searchParams.set(
    "page",
    String(Math.ceil(offset / SEARCH_PAGE_SIZE) + 1),
  );
  const pageProps = await fetchWorkshopPage(url.toString());
  const assets = pageProps?.assets as JsonRecord | undefined;
  if (!assets || !Array.isArray(assets.rows)) {
    throw new AppError("ARMA_REFORGER_WORKSHOP_UNREADABLE");
  }
  return {
    mods: (assets.rows as JsonRecord[])
      .map(toSearchResult)
      .filter((mod) => mod.id !== ""),
    total: Number(assets.count) || 0,
  };
}
