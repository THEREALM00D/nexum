import { useEffect, useState } from "react";
import { Box, FormControlLabel, Switch, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { LaunchAtLoginState } from "@shared/types";
import { useNotification } from "../../../context/NotificationContext";
import LoadingSkeleton from "../../../components/common/LoadingSkeleton";
import { errorMessage } from "../../../utils/appErrorMessage";

interface InstalledAppSwitchProps {
  /** Clés `<prefix>.label`, `.helper`, `.unsupported`, `.on`, `.off`. */
  i18nPrefix: string;
  load: () => Promise<LaunchAtLoginState>;
  save: (enabled: boolean) => Promise<LaunchAtLoginState>;
  /** Position affichée tant que l'état n'est pas lu. */
  fallbackChecked: boolean;
}

/**
 * Interrupteur d'un réglage que seule l'app installée applique (« Lancer avec
 * Windows », « Garder dans la zone de notification »). Grisé, avec une
 * explication, quand le main le dit non supporté (dev, build QA).
 */
export default function InstalledAppSwitch({
  i18nPrefix,
  load,
  save,
  fallbackChecked,
}: InstalledAppSwitchProps) {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const [state, setState] = useState<LaunchAtLoginState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load()
      .then(setState)
      .catch(() => setState(null))
      .finally(() => setLoading(false));
  }, [load]);

  const toggle = async (enabled: boolean) => {
    try {
      const next = await save(enabled);
      setState(next);
      notify(t(`${i18nPrefix}.${next.enabled ? "on" : "off"}`), "success");
    } catch (error) {
      notify(errorMessage(t, error), "error");
    }
  };

  // Explication seulement si le main dit « non supporté » : une erreur de
  // lecture (state null) garde le texte normal, interrupteur grisé. Pendant
  // le chargement, le skeleton prend la taille du texte du cas courant.
  const unsupported = state !== null && !state.supported;

  return (
    <LoadingSkeleton loading={loading}>
      <FormControlLabel
        disabled={state === null || unsupported}
        control={
          <Switch
            checked={state?.enabled ?? fallbackChecked}
            onChange={(event) => toggle(event.target.checked)}
          />
        }
        label={
          <Box>
            <Typography variant="body2">{t(`${i18nPrefix}.label`)}</Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {t(`${i18nPrefix}.${unsupported ? "unsupported" : "helper"}`)}
            </Typography>
          </Box>
        }
      />
    </LoadingSkeleton>
  );
}
