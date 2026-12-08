import { Box, Checkbox, Stack, TextField, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { GameType } from "@shared/types";
import {
  isValidOptionValue,
  type KnownLaunchArg,
} from "@shared/launchArguments";
import { FONT_MONO } from "../../theme";

interface Props {
  gameType: GameType;
  arg: KnownLaunchArg;
  /** Valeur si coché ("" pour un drapeau), undefined si décoché. */
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  disabled?: boolean;
}

/** Ce qui part sur la ligne de commande, affiché sous le libellé. */
function commandText(arg: KnownLaunchArg): string {
  if (arg.flags) return arg.flags.join(" ");
  if (!arg.option) return "";
  const { name, separator } = arg.option;
  return `${name}${separator}…`;
}

/** Argument du catalogue : case à cocher, et champ de valeur s'il en prend une. */
export default function KnownLaunchArgRow({
  gameType,
  arg,
  value,
  onChange,
  disabled,
}: Props) {
  const { t } = useTranslation();
  const checked = value !== undefined;
  const textKey = `launchArgs.games.${gameType}.${arg.id}`;
  const label = t(`${textKey}.label`);
  const launchOption = arg.option;
  const invalid =
    checked && launchOption !== undefined
      ? !isValidOptionValue(launchOption, value.trim())
      : false;
  const inputId = `launch-arg-${arg.id}`;

  return (
    <Stack
      direction="row"
      useFlexGap
      sx={{ gap: 1, alignItems: "flex-start", flexWrap: "wrap" }}
    >
      <Checkbox
        checked={checked}
        disabled={disabled}
        onChange={(event) =>
          onChange(
            event.target.checked
              ? (launchOption?.defaultValue ?? "")
              : undefined,
          )
        }
        slotProps={{ input: { "aria-labelledby": `${inputId}-label` } }}
        sx={{ mt: -0.5 }}
      />
      <Box sx={{ flex: "1 1 260px", minWidth: 0 }}>
        <Typography id={`${inputId}-label`} variant="body2">
          {label}
        </Typography>
        <Typography
          variant="caption"
          component="p"
          sx={{ color: "text.secondary" }}
        >
          {t(`${textKey}.description`)}
        </Typography>
        <Typography
          variant="caption"
          component="p"
          sx={{ color: "text.secondary", fontFamily: FONT_MONO }}
        >
          {commandText(arg)}
        </Typography>
      </Box>
      {launchOption && checked && (
        <TextField
          size="small"
          label={t("launchArgs.value")}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          error={invalid}
          helperText={
            invalid
              ? t(`launchArgs.errors.${launchOption.kind}`)
              : launchOption.defaultValue
                ? t("launchArgs.defaultValue", {
                    value: launchOption.defaultValue,
                  })
                : undefined
          }
          slotProps={{
            htmlInput: {
              inputMode: launchOption.kind === "integer" ? "numeric" : "text",
              "aria-label": t("launchArgs.valueOf", { label }),
            },
          }}
          sx={{ flex: "0 1 200px" }}
        />
      )}
    </Stack>
  );
}
