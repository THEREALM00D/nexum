import { Checkbox, IconButton, Stack, TextField, Tooltip } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useTranslation } from "react-i18next";
import type { CustomLaunchArg } from "@shared/types";
import { isValidCustomArg } from "@shared/launchArguments";
import { FONT_MONO, ROW_DELETE_ICON_SX } from "../../theme";

interface Props {
  row: CustomLaunchArg;
  onChange: (row: CustomLaunchArg) => void;
  onRemove: () => void;
  disabled?: boolean;
}

/** Ligne perso : décochée, elle reste dans la liste mais n'est pas envoyée. */
export default function CustomLaunchArgRow({
  row,
  onChange,
  onRemove,
  disabled,
}: Props) {
  const { t } = useTranslation();
  const invalid = !isValidCustomArg(row.value);

  return (
    <Stack direction="row" sx={{ gap: 1, alignItems: "flex-start" }}>
      <Tooltip title={t("launchArgs.send")}>
        <Checkbox
          checked={row.enabled}
          disabled={disabled}
          onChange={(event) =>
            onChange({ ...row, enabled: event.target.checked })
          }
          slotProps={{ input: { "aria-label": t("launchArgs.send") } }}
        />
      </Tooltip>
      <TextField
        size="small"
        fullWidth
        value={row.value}
        disabled={disabled}
        onChange={(event) => onChange({ ...row, value: event.target.value })}
        error={invalid}
        helperText={invalid ? t("launchArgs.errors.empty") : undefined}
        slotProps={{
          htmlInput: {
            "aria-label": t("launchArgs.newArgument"),
            spellCheck: false,
          },
        }}
        sx={{
          "& input": {
            fontFamily: FONT_MONO,
            color: row.enabled ? "text.primary" : "text.secondary",
            textDecoration: row.enabled ? "none" : "line-through",
          },
        }}
      />
      <Tooltip title={t("launchArgs.remove")}>
        <span>
          <IconButton
            aria-label={t("launchArgs.remove")}
            onClick={onRemove}
            disabled={disabled}
            sx={ROW_DELETE_ICON_SX}
          >
            <DeleteIcon />
          </IconButton>
        </span>
      </Tooltip>
    </Stack>
  );
}
