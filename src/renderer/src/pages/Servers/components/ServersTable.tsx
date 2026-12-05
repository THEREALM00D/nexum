import {
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import ScrollPanel from "../../../components/common/ScrollPanel";
import type { Server, ServerStatus } from "@shared/types";
import ServerRow from "./ServerRow";
import type { ServerActionHandlers } from "./ServerRowActions";
import type { ServerSelection } from "../hooks/useServerSelection";

interface Props extends ServerActionHandlers {
  servers: Server[];
  statuses: Record<string, ServerStatus>;
  activeServerId: string | null;
  onActivate: (server: Server) => void;
  /** Cases cochées : les actions de « Tous les serveurs » ne visent qu'elles. */
  selection: ServerSelection;
}

export default function ServersTable({
  servers,
  statuses,
  activeServerId,
  onActivate,
  selection,
  ...actions
}: Props) {
  const { t } = useTranslation();

  return (
    // Taille du contenu, puis défile seule quand la page manque de place :
    // l'en-tête de la page et la ligne des colonnes restent en vue.
    <ScrollPanel padding={0} grow={false} minHeight={160}>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell padding="checkbox">
              <Checkbox
                size="small"
                checked={selection.allSelected}
                disabled={selection.toggleAllDisabled}
                indeterminate={
                  selection.selected.length > 0 && !selection.allSelected
                }
                onChange={selection.toggleAll}
                slotProps={{
                  input: { "aria-label": t("servers.selection.all") },
                }}
              />
            </TableCell>
            <TableCell>{t("servers.columns.name")}</TableCell>
            <TableCell>{t("servers.columns.status")}</TableCell>
            <TableCell>{t("servers.columns.game")}</TableCell>
            <TableCell>{t("servers.columns.path")}</TableCell>
            <TableCell align="right" />
          </TableRow>
        </TableHead>
        <TableBody>
          {servers.map((server) => (
            <ServerRow
              key={server.id}
              server={server}
              status={statuses[server.id] ?? "stopped"}
              isActive={server.id === activeServerId}
              onActivate={onActivate}
              checked={selection.isSelected(server.id)}
              onToggleChecked={() => selection.toggle(server.id)}
              {...actions}
            />
          ))}
        </TableBody>
      </Table>
    </ScrollPanel>
  );
}
