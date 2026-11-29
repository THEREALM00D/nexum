import { useEffect, useState } from "react";
import { TextField } from "@mui/material";
import {
  integerInputValue,
  isIntegerInRange,
  parseIntegerInput,
} from "../schedule/integerInput";

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  helper: string;
  disabled?: boolean;
  onSave: (value: number) => void;
}

/**
 * Nombre de sauvegardes à garder. La saisie reste telle quelle (champ vidé =
 * `NaN`) et n'est enregistrée qu'en quittant le champ ou sur Entrée : à
 * chaque frappe, « 2 » était enregistré en tapant 25, et une rotation à ce
 * moment supprimait des sauvegardes.
 */
export default function BackupKeepField({
  label,
  value,
  min,
  max,
  helper,
  disabled,
  onSave,
}: Props) {
  const [keep, setKeep] = useState(value);
  useEffect(() => setKeep(value), [value]);
  const valid = isIntegerInRange(keep, min, max);
  const save = () => {
    if (valid && keep !== value) onSave(keep);
  };

  return (
    <TextField
      label={label}
      size="small"
      type="number"
      fullWidth
      value={integerInputValue(keep)}
      disabled={disabled}
      onChange={(event) => setKeep(parseIntegerInput(event.target.value))}
      onBlur={save}
      onKeyDown={(event) => {
        if (event.key === "Enter") save();
      }}
      error={!valid}
      helperText={helper}
      slotProps={{ htmlInput: { min, max } }}
    />
  );
}
