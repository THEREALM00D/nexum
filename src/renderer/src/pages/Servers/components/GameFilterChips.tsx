import { Button, Chip, Stack, Typography } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import { useTranslation } from "react-i18next";
import type { Server } from "@shared/types";
import type { useGameFilter } from "../../../hooks/useGameFilter";

interface Props {
  servers: Server[];
  filter: ReturnType<typeof useGameFilter>;
  shownCount: number;
}

/**
 * Filtre par jeu de la page Serveurs (aussi appliqué au sélecteur de la
 * Sidebar). Seulement avec au moins deux jeux : sinon il ne filtrerait rien.
 */
export default function GameFilterChips({
  servers,
  filter,
  shownCount,
}: Props) {
  const { t } = useTranslation();
  if (filter.present.length < 2) return null;
  const chip = (
    key: string,
    label: string,
    pressed: boolean,
    onClick: () => void,
  ) => (
    <Chip
      key={key}
      label={label}
      icon={pressed ? <CheckIcon /> : undefined}
      color={pressed ? "primary" : "default"}
      variant="outlined"
      onClick={onClick}
      aria-pressed={pressed}
      sx={pressed ? { bgcolor: "action.selected" } : undefined}
    />
  );

  return (
    <Stack
      direction="row"
      useFlexGap
      sx={{ flexWrap: "wrap", alignItems: "center", gap: 1, columnGap: 2 }}
    >
      <Stack
        direction="row"
        useFlexGap
        role="group"
        aria-label={t("servers.filter.label")}
        sx={{ flexWrap: "wrap", gap: 1 }}
      >
        {chip("all", t("servers.filter.all"), !filter.active, filter.clear)}
        {filter.present.map((game) =>
          chip(
            game,
            t("servers.filter.game", {
              game: t(`servers.games.${game}`),
              count: servers.filter((server) => server.gameType === game)
                .length,
            }),
            filter.games.includes(game),
            () => filter.toggle(game),
          ),
        )}
      </Stack>
      <Typography variant="caption" sx={{ color: "text.secondary" }}>
        {filter.active
          ? t("servers.filter.hintFiltered", {
              count: shownCount,
              total: servers.length,
            })
          : t("servers.filter.hint")}
      </Typography>
    </Stack>
  );
}

/** Tous les serveurs sont hors du filtre : le dire, et pouvoir le retirer. */
export function FilterEmptyState({ onClear }: { onClear: () => void }) {
  const { t } = useTranslation();
  return (
    <Stack spacing={1} sx={{ alignItems: "flex-start" }}>
      <Typography variant="body2" sx={{ color: "text.secondary" }}>
        {t("servers.filter.empty")}
      </Typography>
      <Button variant="outlined" onClick={onClear}>
        {t("servers.filter.clear")}
      </Button>
    </Stack>
  );
}
