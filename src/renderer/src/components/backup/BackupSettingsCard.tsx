import type { ReactNode } from "react";
import { Paper, Stack } from "@mui/material";
import SectionTitle from "../common/SectionTitle";
import { SkeletonChildren } from "../common/LoadingSkeleton";

interface Props {
  title: string;
  /** Réglages pas encore lus : chaque champ en skeleton. */
  loading: boolean;
  children: ReactNode;
}

/**
 * Carte de réglages d'une sauvegarde (monde, configuration, profils ARK) :
 * mêmes marges et même espacement partout. Les champs sont pleine largeur
 * dans leur colonne ; un intervalle et un nombre à garder côte à côte vont
 * dans un `BackupFieldsRow`.
 */
export default function BackupSettingsCard({
  title,
  loading,
  children,
}: Props) {
  return (
    <Paper sx={{ p: 2.5 }}>
      <SectionTitle sx={{ mb: 2 }}>{title}</SectionTitle>
      <Stack spacing={2.5}>
        <SkeletonChildren loading={loading}>{children}</SkeletonChildren>
      </Stack>
    </Paper>
  );
}

/** Champs côte à côte, repliés en colonne quand la carte est étroite. */
export function BackupFieldsRow({ children }: { children: ReactNode }) {
  return (
    <Stack
      direction="row"
      useFlexGap
      sx={{
        gap: 2,
        flexWrap: "wrap",
        alignItems: "flex-start",
        "& > *": { flex: "1 1 240px", minWidth: 0 },
      }}
    >
      {children}
    </Stack>
  );
}
