import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  useEffect,
} from "react";
import { Snackbar, Alert, AlertColor, Button, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";

/** Bouton facultatif dans la notification (ex : « Mettre à jour »). */
export interface NotificationAction {
  label: string;
  onClick: () => void;
}

interface Notification {
  message: string;
  severity: AlertColor;
  action?: NotificationAction;
  key: number;
}

interface NotificationContextType {
  notify: (
    message: string,
    severity?: AlertColor,
    action?: NotificationAction,
  ) => void;
  /** Voir `useReserveBottomSpace` ; renvoie la fonction qui libère la place. */
  reserveBottomSpace: () => () => void;
}

// Hauteur d'une barre collée en bas (`UnsavedChangesBar` : ~58 px à 16 px
// du bas) + marge : les notifications s'affichent au-dessus.
const RESERVED_BOTTOM = 88;

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [notification, setNotification] = useState<Notification | null>(null);
  const [open, setOpen] = useState(false);
  const [reservations, setReservations] = useState(0);

  const notify = useCallback(
    (
      message: string,
      severity: AlertColor = "error",
      action?: NotificationAction,
    ) => {
      setNotification({ message, severity, action, key: Date.now() });
      setOpen(true);
    },
    [],
  );

  const reserveBottomSpace = useCallback(() => {
    setReservations((current) => current + 1);
    return () => setReservations((current) => current - 1);
  }, []);

  const handleClose = (_: unknown, reason?: string) => {
    if (reason === "clickaway") return;
    setOpen(false);
  };

  return (
    <NotificationContext.Provider value={{ notify, reserveBottomSpace }}>
      {children}
      <Snackbar
        key={notification?.key}
        open={open}
        // Plus longue avec un bouton : il faut le temps de lire et de cliquer
        autoHideDuration={notification?.action ? 15000 : 5000}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        sx={
          reservations > 0
            ? { bottom: { xs: RESERVED_BOTTOM, sm: RESERVED_BOTTOM } }
            : undefined
        }
      >
        <Alert
          severity={notification?.severity ?? "error"}
          variant="filled"
          onClose={() => setOpen(false)}
          closeText={t("common.close")}
          // `action` remplace la croix par défaut de l'Alert : on la remet
          action={
            notification?.action && (
              <>
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => {
                    notification.action?.onClick();
                    setOpen(false);
                  }}
                >
                  {notification.action.label}
                </Button>
                <IconButton
                  color="inherit"
                  size="small"
                  onClick={() => setOpen(false)}
                  aria-label={t("common.close")}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </>
            )
          }
          sx={{ minWidth: 300, maxWidth: 520 }}
        >
          {notification?.message}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx)
    throw new Error("useNotification must be used within NotificationProvider");
  return ctx;
}

/**
 * Tant que `active` : les notifications s'affichent au-dessus d'une barre
 * collée en bas de la fenêtre (`UnsavedChangesBar`), sinon elles
 * recouvraient ses boutons.
 */
export function useReserveBottomSpace(active: boolean) {
  const { reserveBottomSpace } = useNotification();
  useEffect(
    () => (active ? reserveBottomSpace() : undefined),
    [active, reserveBottomSpace],
  );
}
