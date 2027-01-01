import { createRoot } from "react-dom/client";
import "@fontsource/young-serif";
import "@fontsource-variable/funnel-sans";
import App from "./App.jsx";
import "./styles.css";
import { listen } from "./effects.js";

listen();

createRoot(document.getElementById("root")).render(<App />);
