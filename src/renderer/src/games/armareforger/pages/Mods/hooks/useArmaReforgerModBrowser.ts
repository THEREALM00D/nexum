import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import type {
  ArmaReforgerModSearchParams,
  ArmaReforgerModSearchResult,
} from "@shared/types";
import { usePagedBrowser } from "../../../../../components/mods/usePagedBrowser";
import { errorMessage } from "../../../../../utils/appErrorMessage";

const DEFAULT_PARAMS: ArmaReforgerModSearchParams = {
  search: "",
  // Pas « popularity » : elle met les petits mods récents avant les mods
  // connus dans une recherche.
  sort: "subscribers",
  category: null,
};

const fetchPage = (
  params: ArmaReforgerModSearchParams,
  _offset: number,
  pageIndex: number,
) => window.api.armareforgermods.search(params, pageIndex);

const modId = (mod: ArmaReforgerModSearchResult) => mod.id;

/**
 * Onglet Parcourir : recherche du Workshop et pages chargées (mécanique
 * commune : components/mods/usePagedBrowser). Appelé par la page : la liste
 * survit au changement d'onglet. Première liste lue au premier affichage de
 * l'onglet seulement (`enabled`).
 */
export function useArmaReforgerModBrowser(enabled: boolean) {
  const { t } = useTranslation();
  const browser = usePagedBrowser({
    initialParams: DEFAULT_PARAMS,
    fetchPage,
    keyOf: modId,
  });
  const { load, params, error } = browser;

  useEffect(() => {
    if (enabled) void load(DEFAULT_PARAMS);
  }, [enabled, load]);

  return {
    params,
    mods: browser.mods,
    total: browser.total,
    hasMore: browser.hasMore,
    loading: browser.loading,
    loadingMore: browser.loadingMore,
    error: error === null ? null : errorMessage(t, error),
    listKey: browser.listKey,
    setParams: (patch: Partial<ArmaReforgerModSearchParams>) =>
      void load({ ...params, ...patch }),
    retry: () => void load(params),
    loadMore: browser.loadMore,
  };
}
