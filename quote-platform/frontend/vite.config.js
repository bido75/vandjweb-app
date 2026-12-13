import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// VITE_BASE lets you host the app under a sub-path, e.g. VITE_BASE=/quote/
export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { "/api": process.env.VITE_API_PROXY || "http://localhost:5000" },
  },
});
