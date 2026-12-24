import { useState } from "react";
import { TextField } from "@mui/material";
import type { FieldDef } from "./types";

interface Props {
  field: Pick<FieldDef, "min" | "max" | "step">;
  value: string;
  onChange: (value: number) => void;
}

/**
 * Champ nombre. Texte en cours de frappe gardé à part : un « - » seul vaut
 * "" pour le navigateur, converti en 0 il s'effaçait et « -1 » devenait 1.
 */
export default function NumberInput({ field, value, onChange }: Props) {
  const { min, max, step } = field;
  const [typedText, setTypedText] = useState<string | null>(null);
  return (
    <TextField
      size="small"
      type="number"
      slotProps={{ htmlInput: { step: step ?? "any", min, max } }}
      value={typedText ?? value}
      onChange={(event) => {
        const { value: text, validity } = event.target;
        setTypedText(text);
        // Nombre incomplet (« - ») : la valeur ne change pas encore.
        if (!(validity as ValidityState).badInput) onChange(Number(text));
      }}
      onBlur={() => setTypedText(null)}
      sx={{ flex: 1 }}
    />
  );
}
