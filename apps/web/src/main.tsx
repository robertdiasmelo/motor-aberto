import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { AppErrorBoundary } from "./components/AppErrorBoundary";
import { PwaStatus } from "./components/PwaStatus";
import { installGlobalDiagnostics } from "./diagnostics";
import { initPwa } from "./pwa";
import "./styles.css";

initPwa();
installGlobalDiagnostics();

const root = document.getElementById("root");

if (!root) {
  throw new Error("Elemento #root não encontrado.");
}

createRoot(root).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
    <PwaStatus />
  </StrictMode>,
);
