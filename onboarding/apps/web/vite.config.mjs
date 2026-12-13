import { defineConfig } from "vite";

export default defineConfig({
  base: "/onboarding/",
  server: {
    proxy: { "/api": "http://127.0.0.1:4173" },
  },
});
