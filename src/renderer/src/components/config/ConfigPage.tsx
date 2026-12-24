import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useServer } from "../../context/ServerContext";
import { useOpenFolder } from "../../hooks/useOpenFolder";
import PageHeader from "../common/PageHeader";
import ConfigForm, { type ConfigFormProps } from "./ConfigForm";
import PageFrame from "./PageFrame";

interface ConfigPageProps extends ConfigFormProps {
  titleKey: string;
  subtitleKey: string;
  /** Chemin du dossier de config .ini à ouvrir, dérivé du serverPath. */
  folderPath: (serverPath: string) => string;
  /** Largeur de la page (FormPage, 720 px par défaut). */
  width?: number;
}

/**
 * Page de config data-driven (groupes, recherche) de Palworld, Astroneer et
 * Dragonwilds (.ini) : en-tête et `ConfigForm`, avec le service de
 * lecture/écriture, l'i18n et les options de chaque jeu.
 */
export default function ConfigPage({
  titleKey,
  subtitleKey,
  folderPath,
  width,
  ...formProps
}: ConfigPageProps) {
  const { t } = useTranslation();
  const openFolder = useOpenFolder();
  const { state } = useServer();

  if (!state.serverPath) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "60%",
        }}
      >
        <Typography sx={{ color: "text.secondary" }}>
          {t("config.noServerPath")}
        </Typography>
      </Box>
    );
  }

  return (
    <PageFrame
      width={width}
      header={
        <PageHeader
          title={t(titleKey)}
          subtitle={t(subtitleKey)}
          onOpenFolder={() =>
            openFolder(folderPath(state.serverPath), state.serverPath)
          }
          folderTooltip={t("config.openFolder")}
        />
      }
    >
      <ConfigForm {...formProps} />
    </PageFrame>
  );
}
