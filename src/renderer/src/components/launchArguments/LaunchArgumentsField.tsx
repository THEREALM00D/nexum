import type { ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";
import type { GameType, LaunchArguments } from "@shared/types";
import LaunchArgumentsEditor from "./LaunchArgumentsEditor";

interface Props {
  gameType: GameType;
  label: string;
  /** Explication propre au jeu (ce que le serveur lit, mots de passe…). */
  description?: string;
  value: LaunchArguments;
  onChange: (value: LaunchArguments) => void;
  disabled?: boolean;
  /** Avant le titre (marque « modifié » d'ARK). */
  before?: ReactNode;
  /** Au bout de la ligne du titre (bouton d'annulation d'ARK). */
  after?: ReactNode;
}

/** Arguments de lancement en champ d'une page de config : titre, aide, éditeur. */
export default function LaunchArgumentsField({
  gameType,
  label,
  description,
  value,
  onChange,
  disabled,
  before,
  after,
}: Props) {
  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: "center", gap: 0.75 }}>
        {before}
        <Typography variant="body2" sx={{ flex: 1 }}>
          {label}
        </Typography>
        {after}
      </Stack>
      {description && (
        <Typography
          variant="caption"
          component="p"
          sx={{ color: "text.secondary" }}
        >
          {description}
        </Typography>
      )}
      <Box sx={{ mt: 1.5 }}>
        <LaunchArgumentsEditor
          gameType={gameType}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      </Box>
    </Box>
  );
}
