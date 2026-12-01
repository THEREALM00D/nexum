import { useEffect, useState } from "react";
import { Alert, Button } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ArkFolderServer } from "@shared/types";
import {
  ARK_DEFAULT_MAP,
  essentialFieldId,
} from "@shared/arkSettings/essentials";
import { arkSavedDirName } from "@shared/arkSavedDir";
import { useServer } from "../../../../../context/ServerContext";
import { useArkSettingsDraft } from "../settings/ArkSettingsContext";

const SUFFIX_ID = essentialFieldId("savedDirSuffix");
const MAP_ID = essentialFieldId("map");

/**
 * Un autre serveur ARK de la même installation utilise le même dossier de
 * données (`Saved` ou `Saved_<nom>`) : ils partageraient config et monde.
 * Propose un dossier à part, nommé d'après la carte (dans le brouillon :
 * rien n'est écrit avant Enregistrer).
 */
export default function SharedFolderAlert() {
  const { t } = useTranslation();
  const { state } = useServer();
  const settings = useArkSettingsDraft();
  const serverId = state.activeServerId;
  const [others, setOthers] = useState<ArkFolderServer[]>([]);

  // Relu après chaque lecture du brouillon (ouverture, enregistrement).
  useEffect(() => {
    if (!serverId || settings.loading) return;
    let stale = false;
    window.api.arkSettings
      .sharedFolder(serverId)
      .then((servers) => {
        if (!stale) setOthers(servers);
      })
      .catch(() => {
        if (!stale) setOthers([]);
      });
    return () => {
      stale = true;
    };
  }, [serverId, settings.loading, settings.saving]);

  const mine = settings.valueOf(SUFFIX_ID).toLowerCase();
  const folder = arkSavedDirName(settings.valueOf(SUFFIX_ID));
  const sharing = others.filter(
    (other) => other.savedDirSuffix.toLowerCase() === mine,
  );
  if (sharing.length === 0) return null;

  // Nom de la carte, rendu unique parmi les dossiers de l'installation.
  const taken = new Set(
    others.map((other) => other.savedDirSuffix.toLowerCase()),
  );
  const base = settings.valueOf(MAP_ID) || ARK_DEFAULT_MAP;
  let suggestion = base;
  for (let index = 2; taken.has(suggestion.toLowerCase()); index++)
    suggestion = `${base}_${index}`;

  return (
    <Alert
      severity="warning"
      action={
        <Button
          color="inherit"
          size="small"
          disabled={settings.locked || settings.saving}
          onClick={() => settings.setValue(SUFFIX_ID, suggestion)}
        >
          {t("arkEssentials.sharedFolder.use", {
            folder: arkSavedDirName(suggestion),
          })}
        </Button>
      }
    >
      {t("arkEssentials.sharedFolder.warning", {
        count: sharing.length,
        servers: sharing.map((other) => other.name).join(", "),
        folder,
      })}{" "}
      {t("arkEssentials.sharedFolder.newFolder", { folder })}
    </Alert>
  );
}
