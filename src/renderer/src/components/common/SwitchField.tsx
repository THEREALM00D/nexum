import { FormControlLabel, Stack, Switch, Typography } from "@mui/material";

interface Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  /** Explication sous le libellé. */
  helper?: string;
  disabled?: boolean;
}

/** Interrupteur avec son libellé et, en dessous, une ligne d'explication. */
export default function SwitchField({
  checked,
  onChange,
  label,
  helper,
  disabled,
}: Props) {
  return (
    <FormControlLabel
      disabled={disabled}
      // Avec une aide de plusieurs lignes, l'interrupteur reste en face du
      // libellé (1re ligne) au lieu d'être centré sur tout le bloc.
      sx={helper ? { alignItems: "flex-start" } : undefined}
      control={
        <Switch
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
      }
      label={
        helper ? (
          // 9 px = (38 px d'interrupteur - 20 px de ligne) / 2.
          <Stack sx={{ pt: "9px" }}>
            <Typography variant="body2">{label}</Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {helper}
            </Typography>
          </Stack>
        ) : (
          label
        )
      }
    />
  );
}
