import { useTranslation } from "react-i18next";
import type { ArmaReforgerModsCleanup } from "@shared/types";
import CleanupModsDialog from "../../../../../components/mods/CleanupModsDialog";
import type { useModsCleanup } from "../../../../../components/mods/useModsCleanup";

interface Props {
  cleanup: ReturnType<typeof useModsCleanup<ArmaReforgerModsCleanup>>;
}

/** Nettoyage Arma Reforger : dossiers de profile\addons hors liste. */
export default function ArmaCleanupDialog({ cleanup }: Props) {
  const { t } = useTranslation();
  const notListed = (count: number, names: string, size: number) => ({
    key: "notListed",
    title: t("armaReforgerMods.cleanup.notListed", { count }),
    detail: t("armaReforgerMods.cleanup.notListedHint", { count, names }),
    size,
  });
  const mods = cleanup.preview?.mods;
  const lines =
    mods &&
    (mods.length > 0
      ? [
          notListed(
            mods.length,
            mods.map((mod) => mod.name || mod.id).join(", "),
            mods.reduce((sum, mod) => sum + mod.size, 0),
          ),
        ]
      : []);

  return (
    <CleanupModsDialog
      open={cleanup.open}
      lines={lines ?? null}
      skeletonLine={notListed(
        1,
        "Enfusion Persistence Framework",
        2.4 * 1024 ** 2,
      )}
      texts={{
        title: t("armaReforgerMods.cleanup.title"),
        nothing: t("armaReforgerMods.cleanup.nothing"),
        safe: t("armaReforgerMods.cleanup.safe"),
        stopFirst: t("armaReforgerMods.cleanup.stopFirst"),
      }}
      cleaning={cleanup.cleaning}
      canClean={cleanup.canClean}
      onClose={cleanup.close}
      onConfirm={() => void cleanup.confirm()}
    />
  );
}
