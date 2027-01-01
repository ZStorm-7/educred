import { createRoot } from "react-dom/client";
import "@fontsource/young-serif";
import "@fontsource-variable/shantell-sans";
import App from "./App.jsx";
import "./styles.css";
import { listen } from "./effects.js";
import { applyPrefs } from "./prefs.js";

listen();
applyPrefs();

// Keeps a copy of the site so it opens without internet. Not while developing.
if (import.meta.env.PROD && "serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));

createRoot(document.getElementById("root")).render(<App />);
