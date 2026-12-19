import { Alert, Button, Divider, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ArmaReforgerModSearchResult } from "@shared/types";
import ScrollPanel from "../../../../../components/common/ScrollPanel";
import { skeletonRows } from "../../../../../components/common/LoadingSkeleton";
import BrowseLoadMore from "../../../../../components/mods/BrowseLoadMore";
import type { useArmaReforgerModBrowser } from "../hooks/useArmaReforgerModBrowser";
import BrowseHeader from "./BrowseHeader";
import BrowseModRow from "./BrowseModRow";

// Résultat factice des skeletons (vrai composant, données réalistes).
const PLACEHOLDER: ArmaReforgerModSearchResult = {
  id: "5965550F24A0C152",
  name: "Where Am I",
  summary: "Shows your position on the map with a simple key press.",
  author: "Bohemia Interactive",
  version: "1.0.4",
  size: 204800,
  previewUrl: null,
  subscribers: 66691,
  rating: 0.97,
  ratingCount: 9665,
};

interface Props {
  browser: ReturnType<typeof useArmaReforgerModBrowser>;
  /** ID déjà dans la liste du serveur. */
  listedIds: Set<string>;
  disabled: boolean;
  onAdd: (id: string) => void;
}

// Onglet Parcourir : recherche du Workshop, résultats et « Charger plus ».
export default function ModBrowser({
  browser,
  listedIds,
  disabled,
  onAdd,
}: Props) {
  const { t } = useTranslation();

  return (
    <ScrollPanel
      resetKey={browser.listKey}
      header={
        <BrowseHeader params={browser.params} onChange={browser.setParams} />
      }
    >
      {browser.error ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={browser.retry}>
              {t("armaReforgerMods.browse.retry")}
            </Button>
          }
        >
          {browser.error}
        </Alert>
      ) : (
        <>
          <Stack divider={<Divider />}>
            {browser.loading
              ? skeletonRows(
                  <BrowseModRow
                    mod={PLACEHOLDER}
                    added={false}
                    disabled
                    onAdd={() => {}}
                  />,
                  5,
                )
              : browser.mods.map((mod) => (
                  <BrowseModRow
                    key={mod.id}
                    mod={mod}
                    added={listedIds.has(mod.id)}
                    disabled={disabled}
                    onAdd={onAdd}
                  />
                ))}
          </Stack>
          {!browser.loading && (
            <BrowseLoadMore
              shown={browser.mods.length}
              total={browser.total}
              hasMore={browser.hasMore}
              isSearch={
                browser.params.search !== "" || browser.params.category !== null
              }
              loadingMore={browser.loadingMore}
              onLoadMore={() => void browser.loadMore()}
            />
          )}
        </>
      )}
    </ScrollPanel>
  );
}
