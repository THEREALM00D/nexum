import {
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

interface Props extends ServerActionHandlers {
  servers: Server[];
  statuses: Record<string, ServerStatus>;
  activeServerId: string | null;
  onActivate: (server: Server) => void;
}

export default function ServersTable({
  servers,
  statuses,
  activeServerId,
  onActivate,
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
            <TableCell>{t("servers.columns.name")}</TableCell>
            <TableCell>{t("servers.columns.status")}</TableCell>
            <TableCell>{t("servers.columns.game")}</TableCell>
            <TableCell>{t("servers.columns.path")}</TableCell>
            <TableCell align="right" />
          </TableRow>
        </TableHead>
        <TableBody>
          {servers.map((srv) => (
            <ServerRow
              key={srv.id}
              server={srv}
              status={statuses[srv.id] ?? "stopped"}
              isActive={srv.id === activeServerId}
              onActivate={onActivate}
              {...actions}
            />
          ))}
        </TableBody>
      </Table>
    </ScrollPanel>
  );
}
