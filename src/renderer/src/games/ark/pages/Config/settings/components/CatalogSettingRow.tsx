import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { SettingItem } from "../hooks/useSettingsGroups";
import { useArkSettingsDraft } from "../ArkSettingsContext";
import SettingRow from "./SettingRow";

/**
 * Un réglage (du catalogue ou inconnu) branché sur le brouillon de la page :
 * la même ligne dans Essentiels et Réglages de jeu, une nouvelle prop de
 * `SettingRow` ne peut pas être oubliée d'un côté.
 */
export default function CatalogSettingRow({
  item,
  showSource = false,
  field,
}: {
  item: SettingItem;
  /** Nom du fichier après le libellé (Réglages de jeu, vue « Tous »). */
  showSource?: boolean;
  /** Champ à la place de celui du type (carte d'ARK). */
  field?: ReactNode;
}) {
  const { t } = useTranslation();
  const settings = useArkSettingsDraft();
  const value = settings.valueOf(item.id);
  return (
    <SettingRow
      id={item.id}
      label={item.label}
      description={item.description}
      type={item.def?.type ?? "string"}
      defaultValue={item.def?.default ?? ""}
      options={item.def?.options}
      min={item.def?.min}
      max={item.def?.max}
      value={value}
      overridden={value !== ""}
      written={settings.isWritten(item.id)}
      edited={settings.isEdited(item.id)}
      source={showSource ? t(`arkSettingsUi.sources.${item.file}`) : undefined}
      field={field}
      disabled={settings.locked || settings.saving}
      onChange={settings.setValue}
    />
  );
}
