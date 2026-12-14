import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./i18n";
// Polices de la marque, embarquées (app hors-ligne + CSP font-src 'self')
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-sans/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
// Axes wdth + wght : Archivo Expanded (font-stretch 125 %) pour les titres
import "@fontsource-variable/archivo/wdth.css";
import "./assets/index.css";
import { ignoreInitialFocus } from "./utils/ignoreInitialFocus";
import { blockFileDrop } from "./utils/blockFileDrop";

ignoreInitialFocus();
blockFileDrop();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
