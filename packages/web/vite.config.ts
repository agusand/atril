import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { studyPrograms } from "./build/study-programs-plugin.ts";

export default defineConfig({
  plugins: [react(), studyPrograms()],
  // Loopback only: Tailscale publishes the application to the other devices (decision 3).
  server: { host: "127.0.0.1", port: 5187, strictPort: true },
  preview: { host: "127.0.0.1", port: 5187, strictPort: true },
});
