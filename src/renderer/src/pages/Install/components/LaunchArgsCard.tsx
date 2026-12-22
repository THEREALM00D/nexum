import { useState } from "react";
import { useUnsavedChanges } from "../../../context/UnsavedChangesContext";
import { Button, Paper, Stack } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import { useTranslation } from "react-i18next";
import type { LaunchArgsConfig } from "@shared/types";
import { hasLaunchArgumentErrors } from "@shared/launchArguments";
import { SkeletonChildren } from "../../../components/common/LoadingSkeleton";
import SectionTitle from "../../../components/common/SectionTitle";
import { useNotification } from "../../../context/NotificationContext";
import LaunchArgumentsEditor from "../../../components/launchArguments/LaunchArgumentsEditor";

/** Arguments de lancement de Palworld (seul jeu qui les règle ici). */
export default function LaunchArgsCard({
  launchArgs,
  loading,
  onSave,
}: {
  /** Arguments enregistrés. */
  launchArgs: LaunchArgsConfig;
  /** Arguments pas encore lus : la carte en skeleton. */
  loading: boolean;
  /** Vrai si enregistré. */
  onSave: (next: LaunchArgsConfig) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const [draft, setDraft] = useState(launchArgs);
  const [saving, setSaving] = useState(false);
  // Arguments relus ou enregistrés : le brouillon repart de là.
  const [source, setSource] = useState(launchArgs);
  if (source !== launchArgs) {
    setSource(launchArgs);
    setDraft(launchArgs);
  }

  const dirty = JSON.stringify(draft) !== JSON.stringify(launchArgs);
  useUnsavedChanges(dirty);
  const invalid = hasLaunchArgumentErrors("palworld", draft.launchArguments);

  const save = async () => {
    if (invalid) {
      notify(t("launchArgs.errors.save"), "error");
      return;
    }
    setSaving(true);
    await onSave(draft);
    setSaving(false);
  };

  return (
    <Paper sx={{ p: 2.5 }}>
      <SectionTitle sx={{ mb: 2 }}>
        {t("install.launchArgs.title")}
      </SectionTitle>
      <Stack spacing={2}>
        <SkeletonChildren loading={loading}>
          <LaunchArgumentsEditor
            gameType="palworld"
            value={draft.launchArguments}
            onChange={(launchArguments) => setDraft({ launchArguments })}
            disabled={saving}
          />
          <Stack
            direction="row"
            useFlexGap
            sx={{ gap: 1, justifyContent: "flex-end", flexWrap: "wrap" }}
          >
            <Button
              disabled={!dirty || saving}
              onClick={() => setDraft(launchArgs)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              disabled={!dirty || saving}
              onClick={save}
            >
              {t("common.save")}
            </Button>
          </Stack>
        </SkeletonChildren>
      </Stack>
    </Paper>
  );
}
