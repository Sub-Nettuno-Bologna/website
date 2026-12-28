import { defineConfig, devices } from "@playwright/test";

const port = 4329;
// BASE_URL permette di provare anche un sito già avviato (es. la build di produzione).
const baseURL = process.env.BASE_URL ?? `http://localhost:${port}`;

export default defineConfig({
  testDir: "./tests",
  outputDir: "./node_modules/.cache/playwright",
  fullyParallel: true,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], baseURL, actionTimeout: 5_000 },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `pnpm exec astro dev --ignore-lock --port ${port}`,
        url: `${baseURL}/contatti/`,
        // Seconda protezione oltre alla fetch simulata: senza chiave il server non può inviare email.
        env: { RESEND_API_KEY: "" },
        timeout: 120_000,
      },
});
