import { Checkbox, FormControlLabel, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { Server } from "@shared/types";
import ServerTile from "../../../../components/common/ServerTile";
import { isStopped } from "../../../../components/config/useConfigLoad";
import { useServer } from "../../../../context/ServerContext";
import { LIST_MAX_HEIGHT } from "../../../../theme";

interface Props {
  servers: Server[];
  selected: string[];
  disabled: boolean;
  onChange: (id: string, checked: boolean) => void;
}

/** Serveurs ARK à remplir ; un serveur lancé ne peut pas l'être. */
export default function CopyTargets({
  servers,
  selected,
  disabled,
  onChange,
}: Props) {
  const { t } = useTranslation();
  const { state } = useServer();
  return (
    <Stack sx={{ maxHeight: LIST_MAX_HEIGHT, overflowY: "auto" }}>
      {servers.map((server) => {
        const running = !isStopped(state.statuses[server.id] ?? "stopped");
        const checked = selected.includes(server.id);
        return (
          <FormControlLabel
            key={server.id}
            // Coché puis lancé : on peut encore le décocher.
            disabled={disabled || (running && !checked)}
            control={
              <Checkbox
                checked={checked}
                onChange={(event) => onChange(server.id, event.target.checked)}
              />
            }
            label={
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "center", minWidth: 0 }}
              >
                <ServerTile name={server.name} color={server.color} />
                <Typography variant="body2" noWrap>
                  {server.name}
                </Typography>
                {running && (
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary" }}
                  >
                    {t("arkCopy.targetRunning")}
                  </Typography>
                )}
              </Stack>
            }
          />
        );
      })}
    </Stack>
  );
}
