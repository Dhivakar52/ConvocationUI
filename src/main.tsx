import { createRoot } from "react-dom/client";
import "geist/css/sans.css";
import "geist/css/mono.css";
import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <>
    <App />
  </>,
);
