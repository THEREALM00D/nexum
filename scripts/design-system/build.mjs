// `yarn design:bundle` : reconstruit les fichiers du design system Nexum
// (Claude Design) qui viennent du code, dans `out/design-system/` :
// - `components/bundle.js` : les vrais composants (entry.tsx), en un script
//   classique qui lit `window.React` / `window.ReactDOM` et définit
//   `window.Nexum` ;
// - `tokens.json` : copie de `src/shared/design/tokens.json`.
// Les aperçus et les guides des composants vivent dans le design system.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import { build } from "vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = resolve(root, "out/design-system");
const componentsDir = resolve(outDir, "components");

// Fiches du design system qui montrent un export du bundle, dans l'ordre
// de la page. Une fiche ajoutée dans le design system s'ajoute ici.
const CARDS = [
  "Button",
  "IconButton",
  "TextField",
  "SwitchField",
  "CheckboxField",
  "ToggleButtonGroup",
  "StatusDot",
  "ServerTile",
  "Chip",
  "Alert",
  "LinearProgress",
  "LoadingSkeleton",
  "PageHeader",
  "Section",
  "Tabs",
  "MenuList",
  "Table",
];

await build({
  configFile: false,
  root,
  logLevel: "warn",
  resolve: {
    alias: [
      {
        find: /^react\/jsx-(dev-)?runtime$/,
        replacement: resolve(root, "scripts/design-system/jsx-runtime.js"),
      },
      { find: "@renderer", replacement: resolve(root, "src/renderer/src") },
      { find: "@shared", replacement: resolve(root, "src/shared") },
    ],
  },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  esbuild: { jsx: "automatic", legalComments: "none" },
  build: {
    outDir: componentsDir,
    emptyOutDir: false,
    target: "es2020",
    lib: {
      entry: resolve(root, "scripts/design-system/entry.tsx"),
      formats: ["iife"],
      name: "Nexum",
      fileName: () => "bundle.js",
    },
    rollupOptions: {
      external: ["react", "react-dom"],
      output: { globals: { react: "React", "react-dom": "ReactDOM" } },
      // « "use client" ignoré » pour chaque module MUI : sans objet ici.
      onwarn(warning, warn) {
        if (warning.code !== "MODULE_LEVEL_DIRECTIVE") warn(warning);
      },
    },
  },
});

const bundlePath = resolve(componentsDir, "bundle.js");
const code = readFileSync(bundlePath, "utf8");
// La page du design system peut insérer le bundle dans une balise <script> :
// ces deux suites de caractères la fermeraient.
if (/<\/script|<!--/i.test(code)) {
  throw new Error("bundle.js contient « </script » ou « <!-- »");
}
const header = {
  format: 4,
  namespace: "Nexum",
  components: CARDS.map((name) => ({ name })),
};
writeFileSync(
  bundlePath,
  `/* @ds-bundle: ${JSON.stringify(header)} */\n${code}`,
);

mkdirSync(outDir, { recursive: true });
copyFileSync(
  resolve(root, "src/shared/design/tokens.json"),
  resolve(outDir, "tokens.json"),
);

const size = Math.round(readFileSync(bundlePath).length / 1024);
console.log(
  `out/design-system : components/bundle.js (${size} Ko), tokens.json`,
);
