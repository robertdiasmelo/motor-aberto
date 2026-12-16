import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { PwaStatus } from "./components/PwaStatus";
import { initPwa } from "./pwa";
import "./styles.css";

initPwa();

const root = document.getElementById("root");

if (!root) {
  throw new Error("Elemento #root não encontrado.");
}

createRoot(root).render(
  <StrictMode>
    <App />
    <PwaStatus />
  </StrictMode>,
);
