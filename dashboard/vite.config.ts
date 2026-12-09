import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig(({ command }) => ({
  // GitHub Pages serves the site from /<repo-name>/
  base: command === "build" ? "/faa-wildlife-strike-damage/" : "/",
  plugins: [vue()],
  server: {
    host: "127.0.0.1",
    port: 5173
  }
}));
