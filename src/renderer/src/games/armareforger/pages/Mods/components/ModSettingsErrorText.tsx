import { Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ModSettingsError } from "../utils/modSettingsJson";

/** Erreur du JSON saisi, avec la ligne à corriger ; rien s'il est valide. */
export default function ModSettingsErrorText({
  error,
}: {
  error: ModSettingsError | null;
}) {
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
