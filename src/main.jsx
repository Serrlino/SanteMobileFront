// Polices locales via npm (@fontsource) — aucun appel réseau nécessaire
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700.css";
import "./index.css";
import React from "react";
import ReactDOM from "react-dom/client";
import { AuthProvider } from "./contexts/AuthContext";
import App from "./App";
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode><AuthProvider><App /></AuthProvider></React.StrictMode>
);