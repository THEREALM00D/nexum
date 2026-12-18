import { useState } from "react";
import { Button, Stack, TextField } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useTranslation } from "react-i18next";
import { SMALL_FIELD_HEIGHT } from "../../theme";

interface Props {
  label: string;
  helperText: string;
  /** Valeur acceptée (déjà sans espaces autour) : le bouton s'active. */
  isValid: (value: string) => boolean;
  /** Clavier proposé (« numeric » pour un ID en chiffres). */
  inputMode?: "numeric" | "text";
  disabled: boolean;
  /** Vrai si le mod a été ajouté : le champ est alors vidé. */
  onAdd: (value: string) => Promise<boolean>;
}

/** Champ « ajouter un mod par son ID » des pages Mods (Entrée ou bouton). */
export default function AddModField({
  label,
  helperText,
  isValid,
  inputMode = "text",
  disabled,
  onAdd,
}: Props) {
  const { t } = useTranslation();
  const [value, setValue] = useState("");
  const valid = isValid(value);

  const submit = async () => {
    if (!valid || disabled) return;
    if (await onAdd(value)) setValue("");
  };

  return (
    <Stack
      direction="row"
      useFlexGap
      sx={{ gap: 1.5, alignItems: "flex-start", flexWrap: "wrap" }}
    >
      <TextField
        size="small"
        label={label}
        value={value}
        onChange={(event) => setValue(event.target.value.trim())}
        onKeyDown={(event) => {
          if (event.key === "Enter") void submit();
        }}
        error={value !== "" && !valid}
        helperText={helperText}
        slotProps={{ htmlInput: { inputMode } }}
        sx={{ flex: "1 1 260px" }}
      />
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        disabled={!valid || disabled}
        onClick={() => void submit()}
        sx={{ height: SMALL_FIELD_HEIGHT }}
      >
        {t("modBrowse.addButton")}
      </Button>
    </Stack>
  );
}
