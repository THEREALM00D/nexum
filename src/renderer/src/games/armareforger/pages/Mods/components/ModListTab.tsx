import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ArmaReforgerListedMod } from "@shared/types";
import ModListPanel from "../../../../../components/mods/ModListPanel";
import AddModField from "../../../../../components/mods/AddModField";
import { matchesModSearch } from "../../../../../components/mods/modSearch";
import { useModsCleanup } from "../../../../../components/mods/useModsCleanup";
import type { useArmaReforgerMods } from "../hooks/useArmaReforgerMods";
import { parseArmaReforgerModId } from "@shared/armaReforgerMods";
import ListedModRow from "./ListedModRow";
import DownloadedModsList from "./DownloadedModsList";
import ArmaCleanupDialog from "./ArmaCleanupDialog";

// Ligne factice des skeletons (vrai composant, données réalistes).
const PLACEHOLDER: ArmaReforgerListedMod = {
  modId: "5965550F24A0C152",
  name: "Where Am I",
  version: null,
  enabled: true,
  workshop: null,
  notOnWorkshop: false,
  downloadedVersion: "1.0.4",
};

interface Props {
  mods: ReturnType<typeof useArmaReforgerMods>;
}

// Onglet Liste : ajout par ID ou lien, mods du serveur (actifs puis
// désactivés) puis, dans la même zone qui défile, les mods téléchargés hors
// liste. Fragment : les blocs prennent l'espacement de la page.
export default function ModListTab({ mods }: Props) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  // Ici et pas dans la section : elle disparaît après un nettoyage réussi.
  const cleanup = useModsCleanup(
    {
      preview: window.api.armareforgermods.cleanupPreview,
      cleanup: window.api.armareforgermods.cleanup,
    },
    mods.reload,
  );
  const list = mods.data?.mods ?? [];
  const query = search.trim();
  const matches = (fields: (string | undefined)[]) =>
    !query ||
    matchesModSearch(
      fields.map((field) => field ?? ""),
      query,
    );
  const visible = list.filter((mod) =>
    matches([mod.name, mod.workshop?.name, mod.workshop?.author, mod.modId]),
  );
  const allDownloaded = mods.data?.downloadedNotListed ?? [];
  const downloaded = allDownloaded.filter((mod) => matches([mod.name, mod.id]));
  const disabledCount = list.filter((mod) => !mod.enabled).length;
  const count = [
    t("armaReforgerMods.list.count", { count: list.length }),
    disabledCount
      ? t("armaReforgerMods.list.countDisabled", { count: disabledCount })
      : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <AddModField
        label={t("armaReforgerMods.add.label")}
        helperText={t("armaReforgerMods.add.help")}
        isValid={(value) => parseArmaReforgerModId(value) !== null}
        disabled={mods.busy || mods.loading}
        onAdd={mods.add}
      />

      <ModListPanel
        search={search}
        onSearch={setSearch}
        searchPlaceholder={t("armaReforgerMods.list.search")}
        count={
          query
            ? t("armaReforgerMods.list.countFiltered", {
                shown: visible.length,
                total: list.length,
              })
            : count
        }
        loading={mods.loading}
        skeletonRow={
          <ListedModRow
            mod={PLACEHOLDER}
            disabled
            onEnabledChange={() => {}}
            onVersionChange={() => {}}
            onRemove={() => {}}
          />
        }
        emptyText={t("armaReforgerMods.list.empty")}
        noMatchText={t("armaReforgerMods.list.noMatch")}
        after={
          <DownloadedModsList
            mods={downloaded}
            allMods={allDownloaded}
            disabled={mods.busy}
            onAdd={(id) => void mods.add(id)}
            onClean={() => void cleanup.show()}
          />
        }
      >
        {visible.map((mod) => (
          <ListedModRow
            key={mod.modId}
            mod={mod}
            disabled={mods.busy}
            onEnabledChange={(enabled) =>
              void mods.setEnabled(mod.modId, enabled)
            }
            onVersionChange={(version) =>
              void mods.setVersion(mod.modId, version)
            }
            onRemove={() => void mods.remove(mod.modId)}
          />
        ))}
      </ModListPanel>
      <ArmaCleanupDialog cleanup={cleanup} />
    </>
  );
}
