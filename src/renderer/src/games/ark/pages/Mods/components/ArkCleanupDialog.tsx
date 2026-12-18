import { useTranslation } from "react-i18next";
import type { ArkModsCleanup } from "@shared/types";
import CleanupModsDialog from "../../../../../components/mods/CleanupModsDialog";
import type { useModsCleanup } from "../../../../../components/mods/useModsCleanup";

interface Props {
  cleanup: ReturnType<typeof useModsCleanup<ArkModsCleanup>>;
}

/** Nettoyage ARK : mods hors liste et restes du dossier `.temp`. */
export default function ArkCleanupDialog({ cleanup }: Props) {
  const { t } = useTranslation();
  const { preview } = cleanup;
  const notListed = (count: number, names: string, size: number) => ({
    key: "notListed",
    title: t("arkMods.cleanup.notListed", { count }),
    detail: t("arkMods.cleanup.notListedHint", { count, names }),
    size,
  });
  const lines = preview && [
    ...(preview.mods.length > 0
      ? [
          notListed(
            preview.mods.length,
            preview.mods
              .map(
                (mod) =>
                  mod.name || t("arkMods.list.unknownName", { id: mod.id }),
              )
              .join(", "),
            preview.mods.reduce((sum, mod) => sum + mod.size, 0),
          ),
        ]
      : []),
    ...(preview.tempSize > 0
      ? [
          {
            key: "temp",
            title: t("arkMods.cleanup.temp"),
            detail: t("arkMods.cleanup.tempHint"),
            size: preview.tempSize,
          },
        ]
      : []),
  ];

  return (
    <CleanupModsDialog
      open={cleanup.open}
      lines={lines}
      skeletonLine={notListed(1, "Super Spyglass Plus", 1.8 * 1024 ** 3)}
      texts={{
        title: t("arkMods.cleanup.title"),
        nothing: t("arkMods.cleanup.nothing"),
        safe: t("arkMods.cleanup.safe"),
        stopFirst: t("arkMods.cleanup.stopFirst"),
      }}
      cleaning={cleanup.cleaning}
      canClean={cleanup.canClean}
      onClose={cleanup.close}
      onConfirm={() => void cleanup.confirm()}
    />
  );
}
