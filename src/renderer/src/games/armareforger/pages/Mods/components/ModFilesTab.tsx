import { useState } from "react";
import { Box, Button, IconButton, Stack, Tooltip } from "@mui/material";
import Typography from "@mui/material/Typography";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useTranslation } from "react-i18next";
import DismissibleHint from "../../../../../components/common/DismissibleHint";
import SearchField from "../../../../../components/common/SearchField";
import ScrollPanel from "../../../../../components/common/ScrollPanel";
import { skeletonRows } from "../../../../../components/common/LoadingSkeleton";
import ModConfigFileRow from "../../../../../components/mods/ModConfigFileRow";
import { useServer } from "../../../../../context/ServerContext";
import { useOpenFolder } from "../../../../../hooks/useOpenFolder";
import { useArmaReforgerModFiles } from "../hooks/useArmaReforgerModFiles";
import { useArmaReforgerModFileEditor } from "../hooks/useArmaReforgerModFileEditor";
import ModFileEditorDialog from "./ModFileEditorDialog";

/** Onglet Fichiers des mods : réglages que les mods gardent dans leur fichier. */
export default function ModFilesTab() {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? "fr";
  const { state } = useServer();
  const { data, loading, reload } = useArmaReforgerModFiles();
  const editor = useArmaReforgerModFileEditor(() => void reload());
  const openFolder = useOpenFolder();
  const [search, setSearch] = useState("");

  const files = data?.files ?? [];
  const query = search.trim().toLowerCase();
  const shown = files.filter((file) => file.path.toLowerCase().includes(query));

  return (
    <>
      <DismissibleHint
        storageKey="armaReforgerMods.filesHintHidden"
        text={t("armaReforgerMods.files.hint")}
        showLabel={t("armaReforgerMods.files.hintShow")}
        hideLabel={t("armaReforgerMods.files.hintHide")}
      />
      <ScrollPanel
        minHeight={280}
        resetKey={query}
        header={
          <Stack
            direction="row"
            useFlexGap
            sx={{ gap: 1, flexWrap: "wrap", alignItems: "center" }}
          >
            <Box sx={{ flex: "1 1 240px" }}>
              <SearchField
                value={search}
                onChange={setSearch}
                placeholder={t("armaReforgerMods.files.search")}
                sx={{ width: "100%" }}
              />
            </Box>
            <Tooltip title={t("armaReforgerMods.files.refresh")}>
              <IconButton
                aria-label={t("armaReforgerMods.files.refresh")}
                onClick={() => void reload()}
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Button
              variant="outlined"
              startIcon={<FolderOpenIcon />}
              disabled={!data?.folder}
              onClick={() =>
                data && void openFolder(data.folder, state.serverPath)
              }
            >
              {t("armaReforgerMods.files.openFolder")}
            </Button>
          </Stack>
        }
      >
        {/* `data` null : lecture en échec, on ne sait pas s'il y a des fichiers. */}
        {!loading && data && shown.length === 0 && (
          <Typography variant="body2" sx={{ color: "text.secondary", py: 1 }}>
            {t(`armaReforgerMods.files.${files.length ? "noMatch" : "empty"}`)}
          </Typography>
        )}
        <Stack spacing={0.5}>
          {loading &&
            skeletonRows(
              <ModConfigFileRow
                name="ModName_Config.json"
                size={4096}
                mtime={0}
                locale={locale}
                editLabel={t("armaReforgerMods.files.edit")}
                onOpen={() => {}}
              />,
              6,
            )}
          {shown.map((file) => (
            <ModConfigFileRow
              key={file.path}
              name={file.path}
              size={file.size}
              mtime={file.mtime}
              locale={locale}
              editLabel={t("armaReforgerMods.files.edit")}
              onOpen={() => void editor.open(file.path)}
            />
          ))}
        </Stack>
      </ScrollPanel>
      <ModFileEditorDialog editor={editor} />
    </>
  );
}
