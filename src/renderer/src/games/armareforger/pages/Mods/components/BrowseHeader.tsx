import { useState } from "react";
import { MenuItem, Stack, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import type {
  ArmaReforgerModSearchParams,
  ArmaReforgerModSort,
} from "@shared/types";
import BrowseSearchField from "../../../../../components/mods/BrowseSearchField";

// Tris que la page du Workshop applique vraiment (les autres renvoient
// l'ordre par défaut, voir src/main/games/armareforger/CLAUDE.md).
const SORTS: ArmaReforgerModSort[] = ["popularity", "newest"];

interface Props {
  params: ArmaReforgerModSearchParams;
  onChange: (patch: Partial<ArmaReforgerModSearchParams>) => void;
}

// En-tête de Parcourir : recherche (Entrée ou bouton) et tri.
export default function BrowseHeader({ params, onChange }: Props) {
  const { t } = useTranslation();
  // Texte en cours de frappe : la recherche part à Entrée ou au bouton.
  const [search, setSearch] = useState(params.search);

  const submit = (query: string) => {
    if (query.trim() !== params.search) onChange({ search: query.trim() });
  };

  return (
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
      <TextField
        select
        size="small"
        label={t("armaReforgerMods.browse.sort")}
        value={params.sort}
        onChange={(event) =>
          onChange({ sort: event.target.value as ArmaReforgerModSort })
        }
        sx={{ minWidth: 190 }}
      >
        {SORTS.map((sort) => (
          <MenuItem key={sort} value={sort}>
            {t(`armaReforgerMods.browse.sorts.${sort}`)}
          </MenuItem>
        ))}
      </TextField>
    </Stack>
  );
}
