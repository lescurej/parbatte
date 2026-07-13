import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "maplibre-gl/dist/maplibre-gl.css";
import "./styles.css";
import App from "./App";
import { BoatSettingsProvider } from "./context/BoatSettingsContext";
import { I18nProvider } from "./i18n/I18nContext";
import { registerServiceWorker } from "./pwa/registerServiceWorker";

registerServiceWorker();

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found.");
}

createRoot(rootElement).render(
  <StrictMode>
    <I18nProvider>
      <BoatSettingsProvider>
        <App />
      </BoatSettingsProvider>
    </I18nProvider>
  </StrictMode>,
);
