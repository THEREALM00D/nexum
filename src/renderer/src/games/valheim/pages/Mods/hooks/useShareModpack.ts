import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ModpackShare } from "@shared/types";
import { useNotification } from "../../../../../context/NotificationContext";
import { errorMessage } from "../../../../../utils/appErrorMessage";

/**
 * « Partager le modpack » : crée un code de profil r2modman/Gale avec les
 * mods actifs du serveur. Hook séparé du dialogue : le bouton peut être dans
 * le menu « … » (fenêtre étroite), qui se démonte en se fermant.
 */
export function useShareModpack() {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ModpackShare | null>(null);

  const share = async () => {
    setOpen(true);
    setResult(null);
    setLoading(true);
    try {
      setResult(await window.api.valheim.mods.shareModpack());
    } catch (error) {
      setOpen(false);
      notify(t("valheimMods.share.error", { error: errorMessage(t, error) }));
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.code);
      notify(t("valheimMods.share.copied"), "success");
    } catch {
      notify(t("logs.copyError"));
    }
  };

  return { open, loading, result, share, copy, close: () => setOpen(false) };
}

export type ShareModpackState = ReturnType<typeof useShareModpack>;
