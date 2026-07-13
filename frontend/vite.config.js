import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// React calls /api/*.php; forward to XAMPP's Apache (same-origin to the browser, no CORS)
const apiProxy = {
  "/api": {
    target: "http://localhost",
    changeOrigin: true,
    rewrite: (p) => p.replace(/^\/api/, "/halalpulse-api"),
  },
};

export default defineConfig({
  plugins: [react()],
  // dev server (npm run dev) — local development with HMR
  server: {
    host: true,
    allowedHosts: true,
    proxy: apiProxy,
  },
  // production preview (npm run build && npm run preview) — what the Cloudflare tunnel serves
  preview: {
    port: 5173,
    host: true,
    allowedHosts: true,
    proxy: apiProxy,
  },
});
