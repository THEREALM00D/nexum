import { Stack } from "@mui/material";
import type { SelectOption } from "./types";
import ConfigFieldLabel from "./ConfigFieldLabel";
import ComboInput from "./ComboInput";

interface Props {
  label: string;
  description: string;
  options: SelectOption[];
  value: string;
  /** Champ requis vide. */
  error: boolean;
  helperText?: string;
  onChange: (value: string) => void;
}

/** Ligne de la page de config : libellé + liste qui accepte une valeur tapée. */
export default function ConfigComboField({
  label,
  description,
  options,
  value,
  error,
  helperText,
  onChange,
}: Props) {
  return (
    <Stack direction="row" sx={{ alignItems: "center", gap: 2 }}>
      <ConfigFieldLabel
        label={label}
        description={description}
        minWidth={200}
      />
      <ComboInput
        label={label}
        options={options}
        value={value}
        error={error}
        helperText={helperText}
        onChange={onChange}
        sx={{ flex: 1 }}
      />
    </Stack>
  );
}
