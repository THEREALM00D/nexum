import { Box, Divider, Stack, TextField, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { GameType, LaunchArguments } from "@shared/types";
import { isValidCustomArg, KNOWN_LAUNCH_ARGS } from "@shared/launchArguments";
import AddValueButton from "../schedule/AddValueButton";
import { FONT_MONO, ROW_LIST_SX } from "../../theme";
import KnownLaunchArgRow from "./KnownLaunchArgRow";
import CustomLaunchArgRow from "./CustomLaunchArgRow";

interface Props {
  gameType: GameType;
  value: LaunchArguments;
  onChange: (value: LaunchArguments) => void;
  disabled?: boolean;
}

/**
 * Arguments de lancement d'un serveur, pour tous les jeux : arguments connus
 * du jeu à cocher (`KNOWN_LAUNCH_ARGS`), puis lignes perso qu'on peut
 * désactiver sans les supprimer. Contrôlé : la page garde le brouillon et
 * l'enregistre (bloqué tant qu'une valeur est en erreur,
 * `hasLaunchArgumentErrors`).
 */
export default function LaunchArgumentsEditor({
  gameType,
  value,
  onChange,
  disabled,
}: Props) {
  const { t } = useTranslation();
  const known = KNOWN_LAUNCH_ARGS[gameType];

  // Clés dans l'ordre du catalogue, comme le main les enregistre : décocher
  // puis recocher ne compte pas comme une modification.
  const setKnown = (id: string, next: string | undefined) => {
    const ordered: Record<string, string> = {};
    for (const arg of known) {
      const current = arg.id === id ? next : value.known[arg.id];
      if (current !== undefined) ordered[arg.id] = current;
    }
    onChange({ ...value, known: ordered });
  };
  const setCustom = (custom: LaunchArguments["custom"]) =>
    onChange({ ...value, custom });

  return (
    <Stack spacing={2}>
      {known.length > 0 && (
        <Box>
          <Typography variant="overline" component="h3">
            {t("launchArgs.known")}
          </Typography>
          <Stack divider={<Divider flexItem />} spacing={1}>
            {known.map((arg) => (
              <KnownLaunchArgRow
                key={arg.id}
                gameType={gameType}
                arg={arg}
                value={value.known[arg.id]}
                onChange={(next) => setKnown(arg.id, next)}
                disabled={disabled}
              />
            ))}
          </Stack>
        </Box>
      )}
      <Box>
        {known.length > 0 && (
          <Typography variant="overline" component="h3">
            {t("launchArgs.custom")}
          </Typography>
        )}
        <Typography
          variant="caption"
          component="p"
          sx={{ color: "text.secondary", mb: 1 }}
        >
          {t("launchArgs.customHelper")}
        </Typography>
        {value.custom.length === 0 ? (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("launchArgs.noCustom")}
          </Typography>
        ) : (
          <Stack spacing={1} sx={ROW_LIST_SX}>
            {value.custom.map((row, index) => (
              <CustomLaunchArgRow
                // Pas d'identifiant stable : deux lignes peuvent être égales.
                key={index}
                row={row}
                disabled={disabled}
                onChange={(next) =>
                  setCustom(
                    value.custom.map((current, position) =>
                      position === index ? next : current,
                    ),
                  )
                }
                onRemove={() =>
                  setCustom(
                    value.custom.filter((_, position) => position !== index),
                  )
                }
              />
            ))}
          </Stack>
        )}
        <Box sx={{ mt: 1 }}>
          <AddValueButton
            label={t("launchArgs.add")}
            initial=""
            disabled={disabled}
            // Vide : Ajouter désactivé, sans message (la bulle vient de s'ouvrir).
            errorOf={(text) => (isValidCustomArg(text) ? null : "")}
            renderField={(text, setText) => (
              <TextField
                label={t("launchArgs.newArgument")}
                size="small"
                autoFocus
                value={text}
                onChange={(event) => setText(event.target.value)}
                slotProps={{ htmlInput: { spellCheck: false } }}
                sx={{ minWidth: 260, "& input": { fontFamily: FONT_MONO } }}
              />
            )}
            onAdd={(text) =>
              setCustom([
                ...value.custom,
                { value: text.trim(), enabled: true },
              ])
            }
          />
        </Box>
      </Box>
    </Stack>
  );
}
