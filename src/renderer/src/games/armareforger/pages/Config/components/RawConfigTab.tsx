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
  const unusable = raw.loading || raw.failed || raw.saving;

  return (
    <Stack spacing={2}>
      <Alert severity="info" icon={<InfoOutlinedIcon fontSize="inherit" />}>
        {t("armaReforgerConfig.raw.notice")}
      </Alert>
      <Stack
        direction="row"
        useFlexGap
        sx={{ gap: 1, flexWrap: "wrap", justifyContent: "flex-end" }}
      >
        {raw.dirty && (
          <Button onClick={() => void raw.discard()} disabled={raw.saving}>
            {t("armaReforgerConfig.raw.discard")}
          </Button>
        )}
        <Tooltip title={t("armaReforgerConfig.raw.formatHint")}>
          <span>
            <Button disabled={!!raw.error || unusable} onClick={raw.format}>
              {t("armaReforgerConfig.raw.format")}
            </Button>
          </span>
        </Tooltip>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          disabled={!raw.dirty || !!raw.error || unusable}
          onClick={() => void raw.save()}
        >
          {t("armaReforgerConfig.raw.save")}
        </Button>
      </Stack>
      <Box>
        <JsonErrorText error={raw.error} />
        <LoadingSkeleton loading={raw.loading} fullWidth>
          <JsonEditor
            value={raw.text}
            onChange={raw.setText}
            undoableValue={raw.formattedText}
            readOnly={raw.failed || raw.saving}
            ariaLabel="config.json"
          />
        </LoadingSkeleton>
      </Box>
    </Stack>
  );
}
