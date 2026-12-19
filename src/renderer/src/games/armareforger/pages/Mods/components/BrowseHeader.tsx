import { useState } from "react";
import { Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type {
  ArmaReforgerModCategory,
  ArmaReforgerModSearchParams,
  ArmaReforgerModSort,
} from "@shared/types";
import {
  ARMA_REFORGER_MOD_CATEGORIES,
  looksLikeModIdFragment,
} from "@shared/armaReforgerMods";
import BrowseSearchField from "../../../../../components/mods/BrowseSearchField";
import BrowseSelect from "../../../../../components/mods/BrowseSelect";

// Tris que la page du Workshop applique vraiment (voir
// src/main/games/armareforger/CLAUDE.md).
const SORTS: ArmaReforgerModSort[] = ["subscribers", "popularity", "newest"];
// Valeur du Select pour « toutes les catégories » (un Select n'accepte pas
// null).
const ALL_CATEGORIES = "all";

interface Props {
  params: ArmaReforgerModSearchParams;
  onChange: (patch: Partial<ArmaReforgerModSearchParams>) => void;
}

// En-tête de Parcourir : recherche (Entrée ou bouton), tri, catégorie.
export default function BrowseHeader({ params, onChange }: Props) {
  const { t } = useTranslation();
  // Texte en cours de frappe : la recherche part à Entrée ou au bouton.
  const [search, setSearch] = useState(params.search);

  const submit = (query: string) => {
    if (query.trim() !== params.search) onChange({ search: query.trim() });
  };

  return (
    <Stack spacing={1}>
      <Stack
        direction="row"
        useFlexGap
        sx={{ alignItems: "flex-start", flexWrap: "wrap", gap: 1.5 }}
      >
        <BrowseSearchField
          value={search}
          placeholder={t("armaReforgerMods.browse.search")}
          onChange={setSearch}
          onSubmit={() => submit(search)}
          onClear={() => {
            setSearch("");
            submit("");
          }}
        />
        <BrowseSelect
          label={t("armaReforgerMods.browse.sort")}
          value={params.sort}
          options={SORTS.map((sort) => ({
            value: sort,
            label: t(`armaReforgerMods.browse.sorts.${sort}`),
          }))}
          onChange={(sort) => onChange({ sort })}
        />
        <BrowseSelect<ArmaReforgerModCategory | typeof ALL_CATEGORIES>
          label={t("armaReforgerMods.browse.category")}
          value={params.category ?? ALL_CATEGORIES}
          options={[
            {
              value: ALL_CATEGORIES,
              label: t("armaReforgerMods.browse.allCategories"),
            },
            ...ARMA_REFORGER_MOD_CATEGORIES.map((category) => ({
              value: category,
              label: t(`armaReforgerMods.browse.categories.${category}`),
            })),
          ]}
          onChange={(category) =>
            onChange({
              category: category === ALL_CATEGORIES ? null : category,
            })
          }
        />
      </Stack>
      {looksLikeModIdFragment(params.search) && (
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {t("armaReforgerMods.browse.shortSearchHint", {
            search: params.search,
          })}
        </Typography>
      )}
    </Stack>
  );
}
