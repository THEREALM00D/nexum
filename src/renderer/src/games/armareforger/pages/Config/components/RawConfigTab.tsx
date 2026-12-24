import { Alert, Box, Button, Stack, Tooltip } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import SaveIcon from "@mui/icons-material/Save";
import { useTranslation } from "react-i18next";
import JsonEditor from "../../../../../components/common/JsonEditor";
import LoadingSkeleton from "../../../../../components/common/LoadingSkeleton";
import JsonErrorText from "../../../components/JsonErrorText";
import { useRawConfig } from "../hooks/useRawConfig";

/** config.json tel quel : réglages sans champ, fichier illisible à réparer. */
export default function RawConfigTab() {
  const { t } = useTranslation();
  const raw = useRawConfig();
  const busy = raw.loading || raw.saving;

  // Sinon un éditeur vide, sans explication.
  if (raw.failed) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={raw.retry}>
            {t("armaReforgerMods.notices.retry")}
          </Button>
        }
      >
        {t("armaReforgerConfig.raw.unreadable")}
      </Alert>
    );
  }

  return (
    <Stack spacing={2}>
      <Alert severity="info" icon={<InfoOutlinedIcon fontSize="inherit" />}>
        {t("armaReforgerConfig.raw.notice")}
      </Alert>
      <Stack
        direction="row"
        useFlexGap
        sx={{ gap: 1, flexWrap: "wrap", alignItems: "center" }}
      >
        {/* Dans la barre : l'éditeur ne bouge pas à chaque frappe. */}
        <Box sx={{ flex: "1 1 240px", minHeight: 40, alignContent: "center" }}>
          <JsonErrorText error={raw.error} />
        </Box>
        {raw.dirty && (
          <Button onClick={() => void raw.discard()} disabled={raw.saving}>
            {t("armaReforgerConfig.raw.discard")}
          </Button>
        )}
        <Tooltip title={t("armaReforgerConfig.raw.formatHint")}>
          <span>
            <Button disabled={!!raw.error || busy} onClick={raw.format}>
              {t("armaReforgerConfig.raw.format")}
            </Button>
          </span>
        </Tooltip>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          disabled={!raw.dirty || !!raw.error || busy}
          onClick={() => void raw.save()}
        >
          {t("armaReforgerConfig.raw.save")}
        </Button>
      </Stack>
      <LoadingSkeleton loading={raw.loading} fullWidth>
        <JsonEditor
          value={raw.text}
          onChange={raw.setText}
          undoableValue={raw.formattedText}
          readOnly={raw.saving}
          ariaLabel="config.json"
        />
      </LoadingSkeleton>
    </Stack>
  );
}
