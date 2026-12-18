import { useState } from "react";
import {
  Autocomplete,
  TextField,
  type SxProps,
  type Theme,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { SelectOption } from "./types";
import { optionLabel } from "./optionLabel";

interface Props {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  /** Libellé du champ (bordure) ; sinon nom accessible seulement. */
  label?: string;
  ariaLabel?: string;
  placeholder?: string;
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
  sx?: SxProps<Theme>;
}

// Liste qui accepte aussi une valeur tapée : carte moddée d'ARK, scénario
// d'un mod d'Arma Reforger. La valeur reste brute (celle du fichier ou de la
// ligne de commande) ; un libellé tapé en entier redonne la valeur de son option.
export default function ComboInput({
  options,
  value,
  onChange,
  label,
  ariaLabel,
  placeholder,
  error,
  helperText,
  disabled,
  sx,
}: Props) {
  const { t } = useTranslation();
  const labelOf = (raw: string) => {
    const option = options.find((candidate) => candidate.value === raw);
    return option ? optionLabel(t, option) : raw;
  };
  const valueOf = (text: string) =>
    options.find((option) => optionLabel(t, option) === text)?.value ?? text;

  // ⚠️ Texte tapé gardé tel quel. Avec une valeur contrôlée, MUI remplaçait
  // le texte par le libellé à chaque changement : taper « Ragnarok_WP_X »
  // affichait « Ragnarok » après « _WP » et la valeur devenait Ragnarok_X.
  // D'où value={null} sur l'Autocomplete et ce texte local, qui ne suit la
  // valeur que si elle change de l'extérieur (relecture du fichier).
  const [text, setText] = useState(() => labelOf(value));
  const [syncedValue, setSyncedValue] = useState(value);
  const [syncedOptions, setSyncedOptions] = useState(options);
  if (value !== syncedValue) {
    setSyncedValue(value);
    if (valueOf(text) !== value) setText(labelOf(value));
  }
  // Options lues après coup (scénarios des mods d'Arma Reforger) : la valeur
  // brute affichée prend son libellé, un texte tapé reste tel quel.
  if (options !== syncedOptions) {
    setSyncedOptions(options);
    if (text === value) setText(labelOf(value));
  }

  return (
    <Autocomplete
      freeSolo
      size="small"
      disabled={disabled}
      options={options.map((option) => option.value)}
      // Toute la liste : le champ affiche le libellé choisi, un filtre sur
      // ce texte ne laisserait qu'une option.
      filterOptions={(all) => all}
      getOptionLabel={labelOf}
      value={null}
      inputValue={text}
      // Pas de trim ici : il empêcherait de taper un espace dans un
      // libellé (« The Island »). Le main retire les espaces au bord.
      onInputChange={(_, next) => {
        setText(next);
        onChange(valueOf(next));
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          error={error}
          helperText={helperText}
          slotProps={{
            ...params.slotProps,
            htmlInput: {
              ...params.slotProps.htmlInput,
              "aria-label": ariaLabel,
            },
          }}
        />
      )}
      sx={sx}
    />
  );
}
