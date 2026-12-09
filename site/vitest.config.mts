import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Testes unitários: só os módulos puros de src/lib e src/i18n, em Node, sem navegador.
// `npm test` corre-os (antes do build).
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
