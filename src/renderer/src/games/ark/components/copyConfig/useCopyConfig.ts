import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type {
  ArkCopyModsMode,
  ArkCopyPart,
  ArkCopyPreview,
  ArkCopyRequest,
  ArkCopyResult,
} from "@shared/types";
import { useServer } from "../../../../context/ServerContext";
import { useNotification } from "../../../../context/NotificationContext";
import { errorMessage } from "../../../../utils/appErrorMessage";

const PREVIEW_DELAY_MS = 300;

/**
 * Copie des mods et réglages du serveur affiché vers d'autres serveurs ARK :
 * choix, aperçu recalculé par le main à chaque changement (différé, relu
 * aussi quand un serveur change de statut) et bilan par serveur.
 */
export function useCopyConfig() {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const { state } = useServer();
  // Figé à l'ouverture : le serveur actif peut changer (zone de notification).
  const [sourceId] = useState(state.activeServerId ?? "");
  const [targetIds, setTargetIds] = useState<string[]>([]);
  const [parts, setParts] = useState<ArkCopyPart[]>(["mods", "settings"]);
  const [modsMode, setModsMode] = useState<ArkCopyModsMode>("add");
  const [preview, setPreview] = useState<ArkCopyPreview[] | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [copying, setCopying] = useState(false);
  const [results, setResults] = useState<ArkCopyResult[] | null>(null);

  const request = useMemo<ArkCopyRequest>(
    () => ({ sourceId, targetIds, parts, modsMode }),
    [sourceId, targetIds, parts, modsMode],
  );
  const ready = targetIds.length > 0 && parts.length > 0;
  // Tous les serveurs : un autre du dossier d'une cible peut la bloquer.
  const statusKey = JSON.stringify(state.statuses);

  useEffect(() => {
    if (!ready) {
      setPreview(null);
      setPreviewing(false);
      return;
    }
    let stale = false;
    setPreviewing(true);
    const timer = setTimeout(() => {
      window.api.arkCopy
        .preview(request)
        .then((next) => {
          if (!stale) setPreview(next);
        })
        .catch((error) => {
          if (stale) return;
          setPreview(null);
          notify(errorMessage(t, error), "error");
        })
        .finally(() => {
          if (!stale) setPreviewing(false);
        });
    }, PREVIEW_DELAY_MS);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
    // notify et t : seulement pour l'erreur, pas une raison de relire.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request, ready, statusKey]);

  const copy = async () => {
    setCopying(true);
    try {
      setResults(await window.api.arkCopy.apply(request));
    } catch (error) {
      notify(errorMessage(t, error), "error");
    } finally {
      setCopying(false);
    }
  };

  const toggle = <Value>(list: Value[], value: Value, checked: boolean) =>
    checked ? [...list, value] : list.filter((item) => item !== value);
  // Un serveur lancé ou bloqué n'est pas rempli : le bouton ne le compte pas.
  const copyable = (preview ?? []).filter((target) => !target.blocked);

  return {
    sourceId,
    targetIds,
    setTarget: (id: string, checked: boolean) =>
      setTargetIds((current) => toggle(current, id, checked)),
    parts,
    setPart: (part: ArkCopyPart, checked: boolean) =>
      setParts((current) => toggle(current, part, checked)),
    modsMode,
    setModsMode,
    ready,
    preview,
    pending: previewing,
    copyableCount: copyable.length,
    removedCount: copyable.reduce(
      (sum, target) => sum + target.removedMods.length,
      0,
    ),
    copying,
    results,
    copy,
  };
}
