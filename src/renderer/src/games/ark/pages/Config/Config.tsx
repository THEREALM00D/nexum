import { useCallback, useMemo, useState } from "react";
import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import FormPage from "../../../../components/common/FormPage";
import PageHeader from "../../../../components/common/PageHeader";
import { useServer } from "../../../../context/ServerContext";
import { useNotification } from "../../../../context/NotificationContext";
import { errorMessage } from "../../../../utils/appErrorMessage";
import SettingsTab from "./settings/SettingsTab";
import { ArkSettingsProvider } from "./settings/ArkSettingsContext";
import EssentialsTab from "./essentials/EssentialsTab";
import ListsTab from "./lists/ListsTab";
import RawFilesTab from "./raw/RawFilesTab";
import LaunchImportDialog from "../../components/launchImport/LaunchImportDialog";
import {
  ArkConfigTabs,
  ConfigSavedContext,
  type ConfigTab,
} from "./ConfigTabs";
import { arkSavedDirName } from "@shared/arkSavedDir";
import { arkConfigService } from "../../services/configService";

const hidden = { display: "none" };
// Plus large que les autres pages de config : tableaux des Listes.
const PAGE_WIDTH = 960;
const configFolder = (serverPath: string, savedDirSuffix: string) =>
  `${serverPath}/ShooterGame/${arkSavedDirName(savedDirSuffix)}/Config/WindowsServer`;

/**
 * Configuration ARK : Essentiels (serveur, accès, ports, cluster… : même
 * brouillon que Réglages de jeu), Réglages de jeu
 * (catalogue complet), Listes (Game.ini) et Fichiers bruts. Le serveur
 * réécrit ses deux fichiers à l'arrêt : tout est bloqué tant qu'il tourne.
 * Un onglet est monté à sa 1re visite puis gardé (masqué) : une saisie non
 * enregistrée survit au changement d'onglet, sans tous les monter à
 * l'ouverture. Réglages de jeu occupe toute la hauteur : sa liste défile
 * seule.
 */
export default function ArkConfig() {
  const { t } = useTranslation();
  const { state } = useServer();
  const { notify } = useNotification();
  const [tab, setTab] = useState<ConfigTab>("essentials");
  const [visited, setVisited] = useState<Set<ConfigTab>>(
    () => new Set(["essentials"]),
  );
  // Ligne de lancement reprise : tous les onglets relisent leurs fichiers.
  const [importOpen, setImportOpen] = useState(false);
  const [revision, setRevision] = useState(0);

  const select = useCallback((next: ConfigTab) => {
    setTab(next);
    setVisited((current) =>
      current.has(next) ? current : new Set([...current, next]),
    );
  }, []);
  const [savedRevision, setSavedRevision] = useState(0);
  const saved = useCallback(
    () => setSavedRevision((current) => current + 1),
    [],
  );
  const savedState = useMemo(
    () => ({ revision: savedRevision, saved }),
    [savedRevision, saved],
  );
  const openImport = useCallback(() => setImportOpen(true), []);
  const mounted = (value: ConfigTab) => visited.has(value);
  const shown = (value: ConfigTab) => (tab === value ? undefined : hidden);
  const fill = tab === "settings";

  // Une seule racine, colonne flex de hauteur contrainte : la marge basse
  // de la page (::after d'App.tsx) se place après son dernier enfant.
  return (
    <ConfigSavedContext.Provider value={savedState}>
      {/* Remonté avec les onglets (key) : une reprise de ligne réécrit les
          INI, le brouillon doit les relire et oublier les saisies. */}
      <ArkSettingsProvider key={revision}>
        <Box
          key={revision}
          sx={{ height: "100%", display: "flex", flexDirection: "column" }}
        >
          <LaunchImportDialog
            open={importOpen}
            onClose={() => setImportOpen(false)}
            onApplied={() => setRevision((current) => current + 1)}
          />
          {/* En-tête et onglets rendus une seule fois : une 2e barre,
              masquée, se mesurait à 0 px et s'affichait d'abord avec ses
              flèches de défilement, soulignement reparti de zéro. */}
          <Box sx={{ flex: fill ? "1 1 0" : "0 0 auto", minHeight: 0 }}>
            <FormPage width={PAGE_WIDTH} fill={fill}>
              <PageHeader
                title={t("arkConfig.title")}
                subtitle={t("arkConfig.subtitle")}
                onOpenFolder={() =>
                  void arkConfigService
                    .readConfig()
                    .then(({ savedDirSuffix }) =>
                      window.api.shell.openPath(
                        configFolder(
                          state.serverPath,
                          String(savedDirSuffix ?? ""),
                        ),
                      ),
                    )
                    // INI illisible (verrouillé) : sinon le clic ne faisait rien.
                    .catch((error) => notify(errorMessage(t, error), "error"))
                }
                folderTooltip={t("config.openFolder")}
              />
              <ArkConfigTabs tab={tab} onSelect={select} />
              <Box sx={shown("essentials")}>
                <EssentialsTab onOpenImport={openImport} />
              </Box>
              {mounted("settings") && (
                <Box
                  sx={
                    fill ? { flex: 1, minHeight: 0, display: "flex" } : hidden
                  }
                >
                  <SettingsTab />
                </Box>
              )}
              {mounted("lists") && (
                <Box sx={shown("lists")}>
                  <ListsTab />
                </Box>
              )}
              {mounted("raw") && (
                <Box sx={shown("raw")}>
                  <RawFilesTab />
                </Box>
              )}
            </FormPage>
          </Box>
        </Box>
      </ArkSettingsProvider>
    </ConfigSavedContext.Provider>
  );
}
