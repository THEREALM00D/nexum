import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import UnsavedChangesDialog from "../components/common/UnsavedChangesDialog";

/** Saisie en cours : une valeur, ou une fonction lue au moment de quitter. */
type DirtySource = boolean | (() => boolean);

interface UnsavedChanges {
  register: (id: string, isDirty: () => boolean) => void;
  unregister: (id: string) => void;
  /**
   * À appeler avant de quitter la page ou de changer de serveur actif : vrai
   * tout de suite sans saisie en cours, sinon après « Quitter sans
   * enregistrer », faux pour « Continuer l'édition » (ne rien changer).
   */
  confirmLeave: () => Promise<boolean>;
}

const UnsavedChangesContext = createContext<UnsavedChanges>({
  register: () => {},
  unregister: () => {},
  confirmLeave: async () => true,
});

/**
 * Sorties d'une page protégées : menu latéral, sélecteur de serveur, boutons
 * des notifications, `useNavigate()`, étapes de l'assistant. Les pages se
 * déclarent par `useUnsavedChanges`. Sans ça, une saisie disparaissait sans
 * un mot au premier clic ailleurs (un bouton de notification passe même
 * au-dessus d'une fenêtre ouverte).
 */
export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const sources = useRef(new Map<string, () => boolean>());
  const [pending, setPending] = useState<((leave: boolean) => void) | null>(
    null,
  );

  const register = useCallback((id: string, isDirty: () => boolean) => {
    sources.current.set(id, isDirty);
  }, []);
  const unregister = useCallback((id: string) => {
    sources.current.delete(id);
  }, []);

  const confirmLeave = useCallback(() => {
    const dirty = [...sources.current.values()].some((isDirty) => isDirty());
    if (!dirty) return Promise.resolve(true);
    // Une demande déjà ouverte (bouton de notification cliqué par-dessus la
    // question du menu) est abandonnée : sa sortie n'a pas lieu.
    return new Promise<boolean>((resolve) =>
      setPending((previous) => {
        previous?.(false);
        return resolve;
      }),
    );
  }, []);

  const answer = (leave: boolean) => {
    pending?.(leave);
    setPending(null);
  };

  const value = useMemo(
    () => ({ register, unregister, confirmLeave }),
    [register, unregister, confirmLeave],
  );

  return (
    <UnsavedChangesContext.Provider value={value}>
      {children}
      <UnsavedChangesDialog
        open={pending !== null}
        onKeepEditing={() => answer(false)}
        onDiscard={() => answer(true)}
      />
    </UnsavedChangesContext.Provider>
  );
}

/** Déclare une saisie en cours tant que le composant est affiché. */
export function useUnsavedChanges(dirty: DirtySource): void {
  const { register, unregister } = useContext(UnsavedChangesContext);
  const id = useId();
  const latest = useRef(dirty);
  latest.current = dirty;

  useEffect(() => {
    register(id, () => {
      const current = latest.current;
      return typeof current === "function" ? current() : current;
    });
    return () => unregister(id);
  }, [id, register, unregister]);
}

export const useConfirmLeave = () =>
  useContext(UnsavedChangesContext).confirmLeave;
