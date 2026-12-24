import {
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { FieldDef } from "./types";
import ConfigFieldLabel from "./ConfigFieldLabel";
import ComboInput from "./ComboInput";
import NumberInput from "./NumberInput";
import { optionLabel } from "./optionLabel";
import LaunchArgumentsField from "../launchArguments/LaunchArgumentsField";
import {
  launchArgumentsFromJson,
  launchArgumentsToJson,
} from "@shared/launchArgumentsConvert";

interface Props {
  field: FieldDef;
  value: string | number | boolean;
  onChange: (value: string | number | boolean) => void;
  /** Préfixe des clés i18n (ex: "config.fields" pour Palworld). */
  i18nPrefix: string;
}

export default function ConfigField({
  field,
  value,
  onChange,
  i18nPrefix,
}: Props) {
  const { t } = useTranslation();
  const { key, type, options, required, multiline } = field;
  const baseLabel = t(`${i18nPrefix}.${key}.label`, { defaultValue: key });
  const label = required ? `${baseLabel} *` : baseLabel;
  const missing = !!required && String(value ?? "").trim() === "";
  const description = t(`${i18nPrefix}.${key}.description`, {
    defaultValue: "",
  });

  if (type === "launchArguments" && field.gameType) {
    return (
      <LaunchArgumentsField
        gameType={field.gameType}
        label={baseLabel}
        description={description}
        value={launchArgumentsFromJson(String(value ?? ""))}
        onChange={(next) => onChange(launchArgumentsToJson(next))}
      />
    );
  }

  if (type === "boolean") {
    return (
      <FormControlLabel
        control={
          <Switch
            size="small"
            checked={!!value}
            onChange={(e) => onChange(e.target.checked)}
          />
        }
        label={<ConfigFieldLabel label={label} description={description} />}
        sx={{
          justifyContent: "space-between",
          ml: 0,
          flexDirection: "row-reverse",
        }}
      />
    );
  }

  if (type === "select") {
    // Sans displayEmpty, MUI n'affiche pas le libellé d'une option vide.
    const hasEmptyOption = !!options?.some((option) => option.value === "");
    const unlisted =
      !!value && !options?.some((option) => option.value === String(value));
    return (
      <Stack direction="row" sx={{ alignItems: "center", gap: 2 }}>
        <ConfigFieldLabel
          label={label}
          description={description}
          minWidth={200}
        />
        <FormControl size="small" sx={{ flex: 1 }}>
          <InputLabel shrink={hasEmptyOption || undefined}>{label}</InputLabel>
          <Select
            label={label}
            displayEmpty={hasEmptyOption}
            notched={hasEmptyOption || undefined}
            value={String(value ?? "")}
            onChange={(e) => onChange(e.target.value)}
          >
            {/* Valeur du fichier hors liste : montrée telle quelle, gardée. */}
            {unlisted && (
              <MenuItem value={String(value)}>{String(value)}</MenuItem>
            )}
            {options?.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {optionLabel(t, option)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>
    );
  }

  if (type === "combo") {
    return (
      <Stack direction="row" sx={{ alignItems: "center", gap: 2 }}>
        <ConfigFieldLabel
          label={label}
          description={description}
          minWidth={200}
        />
        <ComboInput
          options={options ?? []}
          value={String(value ?? "")}
          onChange={onChange}
          ariaLabel={baseLabel}
          error={missing}
          helperText={missing ? t("configPage.required") : undefined}
          sx={{ flex: 1 }}
        />
      </Stack>
    );
  }

  return (
    <Stack direction="row" sx={{ alignItems: "center", gap: 2 }}>
      <ConfigFieldLabel
        label={label}
        description={description}
        minWidth={200}
      />
      {type === "number" ? (
        <NumberInput
          field={field}
          value={String(value ?? "")}
          onChange={onChange}
        />
      ) : (
        <TextField
          multiline={multiline}
          minRows={multiline ? 2 : undefined}
          size="small"
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
          error={missing}
          helperText={missing ? t("configPage.required") : undefined}
          sx={{ flex: 1 }}
        />
      )}
    </Stack>
  );
}
