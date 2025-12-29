import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css"; // Garante que o CSS global carregue

// Pega o elemento root do HTML
const rootElement = document.getElementById("root");

if (!rootElement) {
  console.error("ERRO CRÍTICO: Não encontrei a div 'root' no index.html");
} else {
  const root = createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}