import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  build: {
    outDir: "build",
    // The first versions with light-dark(), which the colours are made with.
    cssTarget: ["chrome123", "firefox120", "safari17.5"],
  },
});
