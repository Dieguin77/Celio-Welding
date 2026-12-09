import { defineConfig, devices } from "@playwright/test";

// Testes de navegador: o site real, tal como é publicado, servido a partir de out/ pelo `npm start`
// (scripts/serve-out.mjs). Correr depois de `npm run build`: `npm run test:e2e`.
// Dois projetos: computador (1440 px) e celular (390 px, toque). Só Chromium.
// Porta própria; muda-se com E2E_PORT=<porta>.
const PORT = Number(process.env.E2E_PORT) || 3208;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  timeout: 60_000,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "pt-BR",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "celular",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  // O servidor é sempre o nosso, arrancado aqui: nunca se reaproveita o que já esteja na porta (podia
  // ser o de outro projeto, e os testes correriam contra o site errado). A prontidão verifica-se na
  // imagem de partilha da marca, um arquivo que só este site tem e que não depende do idioma.
  webServer: {
    command: `node scripts/serve-out.mjs ${PORT}`,
    url: `http://localhost:${PORT}/og/home.jpg`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
