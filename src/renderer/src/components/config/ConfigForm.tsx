import type { ReactNode } from "react";
import { useForm } from "@tanstack/react-form";
import { Alert, Button, Stack, Typography } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import { useTranslation } from "react-i18next";
import { useConfigGroups } from "./useConfigGroups";
import { useConfigLoad } from "./useConfigLoad";
import ConfigGroup from "./ConfigGroup";
import ConfigField from "./ConfigField";
import ConfigSearchBar from "./ConfigSearchBar";
import type { ConfigSettings, FieldGroup } from "./types";
import LoadingSkeleton from "../common/LoadingSkeleton";
import { useConfigSubmit } from "./useConfigSubmit";

export interface ConfigFormProps {
  fieldGroups: FieldGroup[];
  /** Préfixe des clés i18n des champs (ex: "config.fields"). */
  i18nFieldsPrefix: string;
  readConfig: () => Promise<ConfigSettings>;
  writeConfig: (
    settings: ConfigSettings,
  ) => Promise<{ success: boolean; error?: string }>;
  /**
   * Appelé après le changement d'un champ — utilisé par Palworld pour
   * appliquer un preset de difficulté quand `Difficulty` change.
   */
  onFieldChange?: (
    key: string,
    value: string | number | boolean,
    setFieldValue: (key: string, value: string | number | boolean) => void,
  ) => void;
  /**
   * Jeux qui réécrivent leur .ini pendant qu'ils tournent ou à l'arrêt
   * (Astroneer, Dragonwilds, ARK) : une modification faite serveur lancé
   * serait perdue.
   * Enregistrement bloqué tant que le serveur n'est pas arrêté, puis
   * relecture du fichier à l'arrêt (le serveur a pu le modifier).
   */
  lockWhileRunning?: boolean;
  /** Bloc d'information propre au jeu, sous le titre ; en fonction : selon la saisie en cours. */
  notice?: ReactNode | ((values: ConfigSettings) => ReactNode);
}

/**
 * Contenu de `ConfigPage` sans l'en-tête : une page à onglets (Arma Reforger)
 * l'affiche dans son propre `PageFrame`.
 */
export default function ConfigForm({
  fieldGroups,
  i18nFieldsPrefix,
  readConfig,
  writeConfig,
  onFieldChange,
  lockWhileRunning,
  notice,
}: ConfigFormProps) {
  const { t } = useTranslation();
  const { saved, submit } = useConfigSubmit(fieldGroups, writeConfig);

  const groups = useConfigGroups(fieldGroups, i18nFieldsPrefix);

  const form = useForm({
    defaultValues: {} as ConfigSettings,
    onSubmit: async ({ value }) => {
      if (await submit(value)) markClean();
    },
  });

  const { loading, locked, markDirty, markClean } = useConfigLoad(
    readConfig,
    (settings) =>
      Object.entries(settings).forEach(([key, fieldValue]) =>
        form.setFieldValue(key as never, fieldValue as never),
      ),
    lockWhileRunning,
  );

  return (
    <>
      {typeof notice === "function" ? (
        <form.Subscribe selector={(formState) => formState.values}>
          {(values) => notice(values)}
        </form.Subscribe>
      ) : (
        notice
      )}

      {locked && (
        <Alert severity="warning">{t("configPage.lockedWhileRunning")}</Alert>
      )}

      {/* Chargement : la page garde sa forme, chaque bloc en skeleton */}
      <LoadingSkeleton loading={loading} fullWidth>
        <ConfigSearchBar
          search={groups.search}
          onSearch={groups.setSearch}
          allExpanded={groups.allExpanded}
          onToggleAll={groups.toggleAll}
        />
      </LoadingSkeleton>

      {/* noValidate : une valeur hors du pas d'un champ, dans un groupe
          replié, bloquait l'enregistrement sans message. Le main valide. */}
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          // ⚠️ Submit d'un portail ou serveur lancé : rien (CLAUDE.md).
          if (event.target !== event.currentTarget || locked) return;
          form.handleSubmit();
        }}
      >
        <Stack spacing={2}>
          {groups.visibleGroups.length === 0 && (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("config.noResults", { query: groups.search })}
            </Typography>
          )}
          {groups.visibleGroups.map((group) => (
            <LoadingSkeleton key={group.labelKey} loading={loading} fullWidth>
              <ConfigGroup
                group={group}
                expanded={groups.expandedGroups.has(group.labelKey)}
                onToggle={() => groups.toggleGroup(group.labelKey)}
                renderField={(field) => (
                  <form.Field name={field.key as never}>
                    {(fieldApi) => (
                      <ConfigField
                        field={field}
                        value={
                          fieldApi.state.value as string | number | boolean
                        }
                        i18nPrefix={i18nFieldsPrefix}
                        onChange={(nextValue) => {
                          markDirty();
                          fieldApi.handleChange(nextValue as never);
                          onFieldChange?.(
                            field.key,
                            nextValue,
                            (key, fieldValue) =>
                              form.setFieldValue(
                                key as never,
                                fieldValue as never,
                              ),
                          );
                        }}
                      />
                    )}
                  </form.Field>
                )}
              />
            </LoadingSkeleton>
          ))}
          <LoadingSkeleton loading={loading} fullWidth>
            <Button
              type="submit"
              variant="contained"
              size="large"
              startIcon={<SaveIcon />}
              color={saved ? "success" : "primary"}
              disabled={locked}
            >
              {saved ? t("config.saved") : t("config.save")}
            </Button>
          </LoadingSkeleton>
        </Stack>
      </form>
    </>
  );
}
