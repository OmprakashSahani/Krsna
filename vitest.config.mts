import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    // Hub tests render the whole page in jsdom and take 2-5 s each; with files running in
    // parallel they can pass the 5 s default on slower machines, so allow more headroom.
    testTimeout: 20_000,
  },
});
