import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// (The old /api/chat bridge and its serverless function were removed on Nov 17:
// the chat goes to the backend's /chat, and the public endpoint spent the site's
// Anthropic key for anyone who found it.)
// REIFGO landing page — Vite + React
export default defineConfig(() => {
  return {
    plugins: [react()],
    server: {
      host: true, // bind all interfaces (127.0.0.1 + LAN) so the browser can always reach it
      port: 5173,
      open: true,
      proxy: {
        // CMS dashboard -> NestJS backend during dev: the Docker test copy
        // (backend-test, 3056). Never 3055, which runs against live data.
        // In production the dashboard calls VITE_API_URL directly instead.
        "/cms-api": {
          target: "http://localhost:3056",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/cms-api/, ""),
        },
      },
    },
  };
});
