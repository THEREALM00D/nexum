/// <reference types="vite/client" />

// Valeur injectée au build par electron.vite.config.ts (define).
interface ImportMetaEnv {
  /** Libellé d'un build QA (puce de la barre de titre). Vide : build normal. */
  readonly RENDERER_VITE_QA_LABEL?: string;
}
