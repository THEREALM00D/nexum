import { Alert, Button, CircularProgress, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import { useTranslation } from "react-i18next";
import { useServers } from "./hooks/useServers";
import ServersTable from "./components/ServersTable";
import ServersEmptyState from "./components/ServersEmptyState";
import ServerDialog from "./components/ServerDialog";
import ConfirmDeleteDialog from "./components/ConfirmDeleteDialog";
import PageHeader from "../../components/common/PageHeader";
import ExportDialog from "../../components/transfer/ExportDialog";
import ImportServerDialog from "./components/ImportServerDialog";
import { useServerTransfer } from "./hooks/useServerTransfer";
import { useBulkActions } from "./hooks/useBulkActions";
import { useServerSelection } from "./hooks/useServerSelection";
import BulkActionsMenu from "./components/BulkActionsMenu";
import BulkConfirmDialog from "./components/BulkConfirmDialog";
import BulkProgressDialog from "./components/BulkProgressDialog";
import BulkProgressBanner from "./components/BulkProgressBanner";
import GameFilterChips, {
  FilterEmptyState,
} from "./components/GameFilterChips";
import { useGameFilter } from "../../hooks/useGameFilter";

export default function Servers({ onOpenSetup }: { onOpenSetup: () => void }) {
  const { t } = useTranslation();
  const {
    state,
    dialogOpen,
    editing,
    deletingServer,
    openAdd,
    openEdit,
    closeDialog,
    handleSubmit,
    openDeleteConfirm,
    closeDeleteConfirm,
    confirmDelete,
    handleActivate,
    handleToggleHidden,
    handleServerAction,
  } = useServers();
  const transfer = useServerTransfer();
  const filter = useGameFilter(state.servers);
  const shown = state.servers.filter(filter.matches);
  const selection = useServerSelection(shown, filter.games);
  const bulk = useBulkActions(shown, filter.games, selection.selected);

  return (
    // Colonne de hauteur contrainte : la liste des serveurs défile seule.
    <Stack spacing={3} sx={{ height: "100%" }}>
      <PageHeader
        title={t("servers.title")}
        subtitle={t("servers.subtitle")}
        actions={
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{
              flexWrap: "wrap",
              justifyContent: "flex-end",
              "& .MuiButton-root": { whiteSpace: "nowrap" },
            }}
          >
            <Button
              variant="outlined"
              startIcon={
                transfer.previewing ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <FileDownloadIcon />
                )
              }
              onClick={transfer.pickFile}
              disabled={transfer.previewing}
            >
              {t("servers.transfer.importButton")}
            </Button>
            <Button
              variant="outlined"
              startIcon={<AutoFixHighIcon />}
              onClick={onOpenSetup}
            >
              {t("servers.setupWizard")}
            </Button>
            {state.servers.length > 0 && (
              <BulkActionsMenu
                label={bulk.label}
                counts={bulk.counts}
                hasSelection={bulk.hasSelection}
                busy={bulk.busy}
                onSelect={bulk.request}
              />
            )}
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openAdd}
            >
              {t("servers.addServer")}
            </Button>
          </Stack>
        }
      />

      {bulk.run && !bulk.dialogOpen && (
        // Reste après la fin : le bilan (un échec) ne doit pas passer inaperçu.
        <BulkProgressBanner
          run={bulk.run}
          servers={state.servers}
          onStopAfterCurrent={bulk.stopAfterCurrent}
          onShowDetails={bulk.openDialog}
          onDismiss={bulk.dismiss}
        />
      )}

      <GameFilterChips
        servers={state.servers}
        filter={filter}
        shownCount={shown.length}
      />

      {state.servers.length === 0 ? (
        <ServersEmptyState onOpenSetup={onOpenSetup} onImport={openAdd} />
      ) : shown.length === 0 ? (
        <FilterEmptyState onClear={filter.clear} />
      ) : (
        <ServersTable
          servers={shown}
          statuses={state.statuses}
          activeServerId={state.activeServerId}
          onActivate={handleActivate}
          selection={selection}
          onStart={(srv) => handleServerAction("start", srv)}
          onStop={(srv) => handleServerAction("stop", srv)}
          onRestart={(srv) => handleServerAction("restart", srv)}
          onEdit={openEdit}
          onExport={transfer.openExport}
          onDelete={openDeleteConfirm}
          onToggleHidden={handleToggleHidden}
        />
      )}

      <ServerDialog
        open={dialogOpen}
        initial={editing}
        onClose={closeDialog}
        onSubmit={handleSubmit}
      />

      <ExportDialog
        open={!!transfer.exporting}
        title={t("servers.transfer.exportTitle", {
          name: transfer.exporting?.name ?? "",
        })}
        description={t("servers.transfer.exportDescription")}
        extra={
          <Alert severity="info">
            {t("servers.transfer.gameFilesWarning")}
          </Alert>
        }
        onClose={transfer.closeExport}
        onExport={transfer.runExport}
      />
      <ImportServerDialog
        preview={transfer.preview}
        onCancel={transfer.cancelImport}
        onImport={transfer.runImport}
      />

      <BulkConfirmDialog
        confirmation={bulk.confirmation}
        servers={state.servers}
        onCancel={bulk.cancelConfirmation}
        onConfirm={bulk.launch}
      />
      <BulkProgressDialog
        open={bulk.dialogOpen}
        run={bulk.run}
        servers={state.servers}
        onClose={bulk.closeDialog}
        onStopAfterCurrent={bulk.stopAfterCurrent}
        onViewLogs={bulk.viewLogs}
      />

      <ConfirmDeleteDialog
        server={deletingServer}
        onClose={closeDeleteConfirm}
        onConfirm={confirmDelete}
      />
    </Stack>
  );
}
