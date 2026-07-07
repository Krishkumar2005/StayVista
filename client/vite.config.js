import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Basic vite config - proxying /api to the backend during local dev so we
// don't have to deal with CORS while developing (production build talks to
// VITE_API_URL directly, see src/api/axios.js).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
