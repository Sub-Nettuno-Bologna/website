import { expect, test, type Page } from "@playwright/test";

const all = (value: "granted" | "denied") => ({
  ad_storage: value,
  ad_user_data: value,
  ad_personalization: value,
  analytics_storage: value,
});

const onlyAnalytics = { ...all("denied"), analytics_storage: "granted" };

/** Comandi gtag presenti nel dataLayer, nell'ordine in cui sono stati inviati. */
const gtagCommands = (page: Page) =>
  page.evaluate(() =>
    (window.dataLayer ?? [])
      .map((entry) => Array.from(entry as ArrayLike<unknown>))
      .filter((args) => args.length > 0)
      .map((args) => (args[0] === "js" ? ["js"] : args))
  );

const banner = (page: Page) => page.locator("#cookie-banner");
const button = (page: Page, name: string) =>
  banner(page).getByRole("button", { name, exact: true });

test.beforeEach(async ({ context, baseURL }) => {
  const { host } = new URL(baseURL!);
  await context.route(
    (url) => url.protocol.startsWith("http") && url.host !== host,
    (route) => route.abort()
  );
  // In sviluppo la barra di Astro copre il fondo della pagina e intercetta i clic.
  await context.route(/dev-toolbar/, (route) => route.abort());
});

test("prima visita: banner visibile e consenso negato prima di GTM", async ({ page }) => {
  await page.goto("/");

  await expect(banner(page)).toBeVisible();
  expect(await gtagCommands(page)).toEqual([["consent", "default", all("denied")], ["js"]]);

  const html = await (await page.request.get("/")).text();
  expect(html.indexOf("googletagmanager.com/gtm.js")).toBeGreaterThan(html.indexOf("ad_storage"));
});

test("Accetta tutti: consenso concesso e ricordato alla visita successiva", async ({ page }) => {
  await page.goto("/");
  await button(page, "Accetta tutti").click();

  await expect(banner(page)).toBeHidden();
  expect((await gtagCommands(page)).at(-1)).toEqual(["consent", "update", all("granted")]);

  await page.goto("/contatti/");
  await expect(banner(page)).toBeHidden();
  expect(await gtagCommands(page)).toEqual([
    ["consent", "default", all("denied")],
    ["consent", "update", all("granted")],
    ["js"],
  ]);
});

test("Rifiuta tutti dalle preferenze: consenso negato e ricordato", async ({ page }) => {
  await page.goto("/");
  await expect(banner(page).getByRole("button")).toHaveText(["Accetta tutti", "Gestisci preferenze"]);
  await button(page, "Gestisci preferenze").click();
  await expect(banner(page).getByRole("button")).toHaveText(["Salva preferenze", "Rifiuta tutti"]);
  await button(page, "Rifiuta tutti").click();

  await expect(banner(page)).toBeHidden();
  expect((await gtagCommands(page)).at(-1)).toEqual(["consent", "update", all("denied")]);

  await page.reload();
  await expect(banner(page)).toBeHidden();
  expect(JSON.stringify(await gtagCommands(page))).not.toContain("granted");
});

test("Gestisci preferenze: tutto preselezionato, si può togliere il marketing", async ({ page }) => {
  await page.goto("/");
  await button(page, "Gestisci preferenze").click();

  const marketing = banner(page).getByRole("checkbox", { name: "Marketing" });
  await expect(banner(page).getByRole("checkbox", { name: "Statistiche" })).toBeChecked();
  await expect(marketing).toBeChecked();
  // Finché non si salva, il consenso resta negato.
  expect(JSON.stringify(await gtagCommands(page))).not.toContain("granted");
  await marketing.uncheck();
  await button(page, "Salva preferenze").click();

  await expect(banner(page)).toBeHidden();
  expect((await gtagCommands(page)).at(-1)).toEqual(["consent", "update", onlyAnalytics]);
});

test("dal footer si può revocare il consenso e i cookie Google vengono cancellati", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await button(page, "Accetta tutti").click();
  await page.evaluate(() => {
    for (const name of ["_ga", "_ga_TEST", "_gcl_au", "altro"]) document.cookie = `${name}=1; path=/`;
  });

  await page.getByRole("contentinfo").getByRole("button", { name: "Preferenze cookie" }).click();
  await expect(banner(page).getByRole("checkbox", { name: "Statistiche" })).toBeChecked();
  await expect(banner(page).getByRole("checkbox", { name: "Marketing" })).toBeChecked();
  await button(page, "Rifiuta tutti").click();

  expect((await gtagCommands(page)).at(-1)).toEqual(["consent", "update", all("denied")]);
  expect((await context.cookies()).map((cookie) => cookie.name)).toEqual(["altro"]);
});

test("scelta scaduta: il banner ricompare e il consenso torna negato", async ({ page }) => {
  await page.addInitScript((consent) => {
    localStorage.setItem("cookie-consent", JSON.stringify({ expires: Date.now() - 1, consent }));
  }, all("granted"));
  await page.goto("/");

  await expect(banner(page)).toBeVisible();
  expect(JSON.stringify(await gtagCommands(page))).not.toContain("granted");
});

test("il banner porta all'informativa privacy", async ({ page }) => {
  await page.goto("/");
  await banner(page).getByRole("link", { name: "Privacy e cookie" }).click();

  await expect(page).toHaveURL(/\/privacy\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Privacy e cookie");
});
