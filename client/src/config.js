// The static demo build (npm run build:demo) runs without the Node server:
// ships come from the in-browser simulator and news straight from GDELT.
export const DEMO = import.meta.env.VITE_DEMO === "true";
export const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
