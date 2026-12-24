import { Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { JsonError } from "../utils/jsonErrors";

interface Props {
  /** `error` : clé du message (réglages de mods : erreurs de plus). */
  error: (Omit<JsonError, "error"> & { error: string }) | null;
}

/** Erreur du JSON saisi, avec la ligne à corriger ; rien s'il est valide. */
export default function JsonErrorText({ error }: Props) {
  const { t } = useTranslation();
  let message = "";
  if (error) {
    const key =
      error.error === "syntax" && error.line === null
        ? "syntaxUnknownLine"
        : error.error;
    message = t(`armaReforgerMods.settings.errors.${key}`, {
      line: error.line,
      key: error.key,
    });
  }
  // Région toujours présente : sinon l'apparition de l'erreur n'est pas lue.
  return (
    <Typography
      variant="caption"
      component="p"
      role="status"
      sx={{ color: "error.light" }}
    >
      {message}
    </Typography>
  );
}
