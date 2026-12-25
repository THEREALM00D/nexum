// Composants réels de Nexum (MUI + thème de l'app), exposés en
// `window.Nexum` pour les aperçus du design system Nexum (Claude Design).
// Construit par `yarn design:bundle` (build.mjs) ; React vient de la page.
import { CssBaseline, ThemeProvider } from "@mui/material";
import type { ReactNode } from "react";
import PlayArrow from "@mui/icons-material/PlayArrow";
import Stop from "@mui/icons-material/Stop";
import RestartAlt from "@mui/icons-material/RestartAlt";
import MoreHoriz from "@mui/icons-material/MoreHoriz";
import Add from "@mui/icons-material/Add";
import Delete from "@mui/icons-material/Delete";
import Edit from "@mui/icons-material/Edit";
import FolderOpen from "@mui/icons-material/FolderOpen";
import Search from "@mui/icons-material/Search";
import Save from "@mui/icons-material/Save";
import ContentCopy from "@mui/icons-material/ContentCopy";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import OpenInNew from "@mui/icons-material/OpenInNew";
import Settings from "@mui/icons-material/Settings";
import Download from "@mui/icons-material/Download";
import Check from "@mui/icons-material/Check";
import {
  darkTheme,
  FOCUS_RING_SX,
  NEXUM,
  ROW_CHIP_SX,
  ROW_DELETE_ICON_SX,
} from "@renderer/theme";

export {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  LinearProgress,
  ListItemIcon,
  ListItemText,
  MenuItem,
  MenuList,
  Paper,
  Skeleton,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
export { default as StatusDot } from "@renderer/components/common/StatusDot";
export { default as ServerTile } from "@renderer/components/common/ServerTile";
export { default as SectionTitle } from "@renderer/components/common/SectionTitle";
export { default as PageHeader } from "@renderer/components/common/PageHeader";
export { default as SwitchField } from "@renderer/components/common/SwitchField";
export { default as CheckboxField } from "@renderer/components/common/CheckboxField";
export { default as Section } from "@renderer/components/common/Section";
export { default as LoadingSkeleton } from "@renderer/components/common/LoadingSkeleton";

/** Icônes Material utilisées par les aperçus. */
export const icons = {
  PlayArrow,
  Stop,
  RestartAlt,
  MoreHoriz,
  Add,
  Delete,
  Edit,
  FolderOpen,
  Search,
  Save,
  ContentCopy,
  VisibilityOff,
  OpenInNew,
  Settings,
  Download,
  Check,
};
export const sx = { ROW_CHIP_SX, ROW_DELETE_ICON_SX, FOCUS_RING_SX };
export const colors = NEXUM;
export const theme = darkTheme;

/** Thème Nexum + CssBaseline autour d'un aperçu. */
export function NexumTheme({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
