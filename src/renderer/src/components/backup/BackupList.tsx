import {
  Button,
  CircularProgress,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import BackupIcon from "@mui/icons-material/Backup";
import { useTranslation } from "react-i18next";
import type { BackupEntry, ServerStatus } from "@shared/types";
import ScrollPanel from "../common/ScrollPanel";
import LoadingSkeleton, { skeletonRows } from "../common/LoadingSkeleton";
import BackupRow from "./BackupRow";
import SectionTitle from "../common/SectionTitle";

// Ligne d'exemple des skeletons (forme d'une vraie sauvegarde, jamais affichée)
const PLACEHOLDER: BackupEntry = {
  name: "backup-2026-01-01_00-00-00.zip",
  path: "",
  size: 20_000_000,
  createdAt: 0,
  beforeUpdate: false,
  locked: false,
  note: "",
};

interface Props {
  backups: BackupEntry[];
  /** Liste pas encore lue : titre et lignes en skeleton. */
  loading: boolean;
  creating: boolean;
  restoring: string | null;
  serverPath: string;
  status: ServerStatus;
  onCreate: () => void;
  onRestore: (entry: BackupEntry) => void;
  onDelete: (entry: BackupEntry) => void;
  onLock: (entry: BackupEntry) => void;
}

export default function BackupList({
  backups,
  loading,
  creating,
  restoring,
  serverPath,
  status,
  onCreate,
  onRestore,
  onDelete,
  onLock,
}: Props) {
  const { t } = useTranslation();
  const noop = () => {};

  return (
    <ScrollPanel
      padding={2.5}
      grow={false}
      minHeight={160}
      header={
        <>
          <Stack
            direction="row"
            useFlexGap
            spacing={1.5}
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              mb: 1.5,
            }}
          >
            <LoadingSkeleton loading={loading} sx={{ flex: 1 }}>
              <SectionTitle>
                {t("backup.list.title", { count: backups.length })}
              </SectionTitle>
            </LoadingSkeleton>
            <Button
              variant="contained"
              size="small"
              startIcon={
                creating ? <CircularProgress size={14} /> : <BackupIcon />
              }
              disabled={!serverPath || creating}
              onClick={onCreate}
            >
              {creating ? t("backup.list.creating") : t("backup.list.create")}
            </Button>
          </Stack>
          <Divider />
        </>
      }
    >
      {loading ? (
        <Stack spacing={1}>
          {skeletonRows(
            <BackupRow
              entry={PLACEHOLDER}
              restoring={false}
              restoreDisabled
              onRestore={noop}
              onDelete={noop}
              onLock={noop}
            />,
          )}
        </Stack>
      ) : backups.length === 0 ? (
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {t("backup.list.none")}
        </Typography>
      ) : (
        <Stack spacing={1}>
          {backups.map((entry) => (
            <BackupRow
              key={entry.path}
              entry={entry}
              restoring={restoring === entry.path}
              restoreDisabled={status === "running" || restoring !== null}
              onRestore={onRestore}
              onDelete={onDelete}
              onLock={onLock}
            />
          ))}
        </Stack>
      )}
    </ScrollPanel>
  );
}
