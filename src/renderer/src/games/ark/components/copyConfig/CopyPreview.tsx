import { Alert, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ArkCopyMod, ArkCopyPreview } from "@shared/types";
import { appErrorMessage } from "../../../../utils/appErrorMessage";
import { MAP_OPTIONS } from "../../pages/Config/essentials/sections";

interface Props {
  preview: ArkCopyPreview;
  name: string;
}

const modName = (mod: ArkCopyMod) => mod.name || String(mod.id);

/** Ce que la copie changera chez un serveur (noms seulement). */
export default function CopyPreview({ preview, name }: Props) {
  const { t } = useTranslation();
  const { addedMods, removedMods } = preview;
  const moddedMap = !MAP_OPTIONS.some(({ value }) => value === preview.map);
  const lines = [
    addedMods.length > 0 &&
      t("arkCopy.preview.addedMods", {
        count: addedMods.length,
        list: addedMods.map(modName).join(", "),
      }),
    preview.modsChanged && t("arkCopy.preview.modsOrder"),
    preview.settings.length > 0 &&
      t("arkCopy.preview.settings", {
        count: preview.settings.length,
        list: preview.settings.join(", "),
      }),
    preview.resetSettings.length > 0 &&
      t("arkCopy.preview.resetSettings", {
        count: preview.resetSettings.length,
        list: preview.resetSettings.join(", "),
      }),
    preview.modSettings.length > 0 &&
      t("arkCopy.preview.modSettings", {
        count: preview.modSettings.length,
        list: preview.modSettings.join(", "),
      }),
    preview.options.length > 0 &&
      t("arkCopy.preview.options", {
        count: preview.options.length,
        list: preview.options.join(", "),
      }),
  ].filter((line): line is string => typeof line === "string");
  const unchanged = lines.length === 0 && removedMods.length === 0;

  return (
    <Stack spacing={0.75}>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {name}
      </Typography>
      {preview.blocked ? (
        <Alert severity="error">{appErrorMessage(t, preview.blocked)}</Alert>
      ) : (
        <>
          {lines.map((line) => (
            <Typography
              key={line}
              variant="body2"
              sx={{ color: "text.secondary", overflowWrap: "anywhere" }}
            >
              {line}
            </Typography>
          ))}
          {unchanged && (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("arkCopy.preview.unchanged")}
            </Typography>
          )}
          {removedMods.length > 0 && (
            <Alert severity="warning">
              {t("arkCopy.preview.removedMods", {
                count: removedMods.length,
                list: removedMods.map(modName).join(", "),
              })}{" "}
              {moddedMap &&
                t("arkCopy.preview.moddedMap", { map: preview.map })}
            </Alert>
          )}
          {preview.platformDiffers && (
            <Alert severity="warning">
              {t("arkCopy.preview.platformDiffers")}
            </Alert>
          )}
          {preview.sharedConfig && (
            <Alert severity="info">{t("arkCopy.preview.sharedConfig")}</Alert>
          )}
          {preview.alsoChanged.length > 0 && (
            <Alert severity="warning">
              {t("arkCopy.preview.alsoChanged", {
                count: preview.alsoChanged.length,
                list: preview.alsoChanged.join(", "),
              })}
            </Alert>
          )}
        </>
      )}
    </Stack>
  );
}
