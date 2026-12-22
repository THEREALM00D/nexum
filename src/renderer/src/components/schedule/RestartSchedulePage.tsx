import { Alert } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useRestartSchedule, type ScheduleForm } from "./useRestartSchedule";
import RestartTimesSection from "./RestartTimesSection";
import WarningsSection from "./WarningsSection";
import GameUpdatesSection from "./GameUpdatesSection";
import FormPage from "../common/FormPage";
import PageHeader from "../common/PageHeader";
import UnsavedChangesBar from "../common/UnsavedChangesBar";
import { useUnsavedChanges } from "../../context/UnsavedChangesContext";

interface Props {
  /** Texte d'information du jeu (comment se passe l'arrêt). */
  infoKey?: string;
  /** Bloc propre au jeu affiché au-dessus du formulaire (Palworld : API REST). */
  notice?: ReactNode;
  /** Cartes propres au jeu, enregistrées avec le reste (ARK : créatures sauvages). */
  extraSections?: (form: ScheduleForm) => ReactNode;
}

/**
 * Page « Planification » de tous les jeux : seuls le texte d'information,
 * un éventuel bloc et des cartes propres au jeu changent d'un jeu à l'autre.
 */
export default function RestartSchedulePage({
  infoKey,
  notice,
  extraSections,
}: Props) {
  const { t } = useTranslation();
  const {
    config,
    loading,
    changeCount,
    saving,
    invalid,
    update,
    cancel,
    save,
  } = useRestartSchedule();
  useUnsavedChanges(changeCount > 0);
  const form: ScheduleForm = { config, update, loading };

  return (
    <FormPage>
      <PageHeader
        title={t("schedule.title")}
        subtitle={t("schedule.subtitle")}
      />

      {infoKey && (
        <Alert severity="info" icon={<InfoOutlinedIcon fontSize="inherit" />}>
          {t(infoKey)}
        </Alert>
      )}
      {notice}

      <RestartTimesSection {...form} />
      <WarningsSection {...form} />
      <GameUpdatesSection {...form} />
      {extraSections?.(form)}

      {/* Collée en bas de l'écran : la page est longue, Enregistrer reste
          à portée après une modification en haut. */}
      <UnsavedChangesBar
        count={changeCount}
        saveLabel={t("schedule.save")}
        saving={saving}
        invalid={invalid}
        invalidText={t("schedule.invalid")}
        onCancel={cancel}
        onSave={save}
      />
    </FormPage>
  );
}
