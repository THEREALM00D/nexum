import { FormControlLabel, Radio, RadioGroup, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { ArkCopyModsMode, ArkCopyPart } from "@shared/types";
import { ARK_COPY_PARTS } from "@shared/arkCopy";
import CheckboxField from "../../../../components/common/CheckboxField";

interface Props {
  parts: ArkCopyPart[];
  modsMode: ArkCopyModsMode;
  onPartChange: (part: ArkCopyPart, checked: boolean) => void;
  onModsModeChange: (mode: ArkCopyModsMode) => void;
}

/** Ce qui est copié, et le sort de la liste de mods de la cible. */
export default function CopyParts({
  parts,
  modsMode,
  onPartChange,
  onModsModeChange,
}: Props) {
  const { t } = useTranslation();
  return (
    <Stack spacing={0.5}>
      {ARK_COPY_PARTS.map((part) => (
        <Stack key={part}>
          <CheckboxField
            checked={parts.includes(part)}
            onChange={(checked) => onPartChange(part, checked)}
            label={t(`arkCopy.parts.${part}.label`)}
            helper={t(`arkCopy.parts.${part}.helper`)}
          />
          {part === "mods" && parts.includes("mods") && (
            <RadioGroup
              aria-label={t("arkCopy.parts.mods.label")}
              value={modsMode}
              onChange={(_, value) =>
                onModsModeChange(value as ArkCopyModsMode)
              }
              sx={{ pl: 4 }}
            >
              {(["add", "replace"] as const).map((mode) => (
                <FormControlLabel
                  key={mode}
                  value={mode}
                  control={<Radio size="small" />}
                  label={t(`arkCopy.modsMode.${mode}`)}
                  slotProps={{ typography: { variant: "body2" } }}
                />
              ))}
            </RadioGroup>
          )}
        </Stack>
      ))}
    </Stack>
  );
}
