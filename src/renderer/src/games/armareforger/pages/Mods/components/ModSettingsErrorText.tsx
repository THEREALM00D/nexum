import { Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ParsedModSettings } from "../utils/modSettingsJson";

/** Erreur du JSON saisi, avec la ligne à corriger ; rien s'il est valide. */
export default function ModSettingsErrorText({
  parsed,
}: {
  parsed: ParsedModSettings;
}) {
  const { t } = useTranslation();
  let message = "";
  if ("error" in parsed) {
    const key =
      parsed.error === "syntax" && parsed.line === null
        ? "syntaxUnknownLine"
        : parsed.error;
    message = t(`armaReforgerMods.settings.errors.${key}`, {
      line: parsed.line,
      key: parsed.key,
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
