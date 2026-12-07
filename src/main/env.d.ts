/// <reference types="electron-vite/node" />

// Valeurs injectées au build par electron.vite.config.ts (define).
interface ImportMetaEnv {
  /** Clé de l'API CurseForge (mods ARK). Absente : pas d'appel à l'API. */
  readonly MAIN_VITE_CURSEFORGE_API_KEY?: string;
  /** Libellé d'un build QA (`startup/qaBuild.ts`). Vide : build normal. */
  readonly MAIN_VITE_QA_LABEL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
