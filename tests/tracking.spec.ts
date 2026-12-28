import { expect, test, type Page } from "@playwright/test";

const person = {
  name: "Persona Di Prova",
  email: "prova@example.com",
  phone: "3330000000",
  message: "Messaggio riservato di prova",
};

type Outcome = "success" | "server-error" | "network-error";

/** Simula l'endpoint del form: nessun messaggio arriva al club. Conta gli invii. */
async function mockContact(page: Page, outcome: Outcome, delay = 0) {
  const calls = { count: 0 };
  await page.route("**/_actions/contact**", async (route) => {
    calls.count += 1;
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    if (outcome === "network-error") return route.abort();
    if (outcome === "server-error") {
      return route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({
          type: "AstroActionError",
          code: "INTERNAL_SERVER_ERROR",
          status: 500,
          message: "Errore invio form",
        }),
      });
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json+devalue",
      body: '[{"success":1},true]',
    });
  });
  return calls;
}

const dataLayerEvents = (page: Page, name: string) =>
  page.evaluate(
    (eventName) =>
      ((window.dataLayer ?? []) as { event?: string }[]).filter(
        (entry) => entry.event === eventName
      ),
    name
  );

async function fillForm(page: Page) {
  await page.locator("#contact-name").fill(person.name);
  await page.locator("#contact-email").fill(person.email);
  await page.locator("#contact-phone").fill(person.phone);
  await page.locator("#contact-message").fill(person.message);
}

const submit = (page: Page) => page.locator("[data-submit-button]").click();

test.beforeEach(async ({ context, baseURL }) => {
  // Niente traffico esterno: GTM e Analytics non devono ricevere dati dai test.
  const { host } = new URL(baseURL!);
  await context.route(
    (url) => url.protocol.startsWith("http") && url.host !== host,
    (route) => route.abort()
  );
  // In sviluppo la barra di Astro copre il fondo della pagina e intercetta i clic.
  await context.route(/dev-toolbar/, (route) => route.abort());
  // Scelta cookie già fatta: qui il banner coprirebbe i pulsanti (vedi consent.spec.ts).
  await context.addInitScript(() => {
    localStorage.setItem("cookie-consent", JSON.stringify({ expires: Date.now() + 60_000, consent: {} }));
  });
});

test.describe("generate_lead", () => {
  const cases = [
    { title: "prova subacquea", path: "/prova-gratuita/", course: "sub" },
    { title: "prova apnea", path: "/prova-gratuita/", choice: "Apnea", course: "apnea" },
    { title: "contatti", path: "/contatti/", course: "generico" },
    { title: "campagna nascosta", path: "/domande-frequenti/", course: "generico" },
  ];

  for (const { title, path, choice, course } of cases) {
    test(`${title}: un solo evento con course "${course}"`, async ({ page }) => {
      const calls = await mockContact(page, "success");
      await page.goto(path);
      if (choice) await page.locator("#contact-form").getByText(choice, { exact: true }).click();
      await fillForm(page);
      await submit(page);

      await expect(page.locator("#success-message")).toBeVisible();
      expect(calls.count).toBe(1);
      expect(await dataLayerEvents(page, "generate_lead")).toEqual([
        { event: "generate_lead", form_location: path, course },
      ]);
    });
  }

  test("nessun dato personale nel dataLayer", async ({ page }) => {
    await mockContact(page, "success");
    await page.goto("/prova-gratuita/");
    await fillForm(page);
    await submit(page);
    await expect(page.locator("#success-message")).toBeVisible();

    expect(await dataLayerEvents(page, "generate_lead")).toHaveLength(1);
    const dump = await page.evaluate(() => JSON.stringify(window.dataLayer));
    for (const value of Object.values(person)) expect(dump).not.toContain(value);
  });

  test("doppio clic: un solo invio e un solo evento", async ({ page }) => {
    const calls = await mockContact(page, "success", 300);
    await page.goto("/contatti/");
    await fillForm(page);
    await page.locator("[data-submit-button]").dblclick();

    await expect(page.locator("#success-message")).toBeVisible();
    expect(calls.count).toBe(1);
    expect(await dataLayerEvents(page, "generate_lead")).toHaveLength(1);
  });

  for (const outcome of ["server-error", "network-error"] as const) {
    test(`${outcome}: nessun evento`, async ({ page }) => {
      const calls = await mockContact(page, outcome);
      await page.goto("/prova-gratuita/");
      await fillForm(page);
      await submit(page);

      await expect(page.locator("#error-message")).toBeVisible();
      expect(calls.count).toBe(1);
      expect(await dataLayerEvents(page, "generate_lead")).toEqual([]);
    });
  }

  test("campi non validi: nessun invio e nessun evento", async ({ page }) => {
    const calls = await mockContact(page, "success");
    await page.goto("/prova-gratuita/");
    await fillForm(page);
    await page.locator("#contact-email").fill("non-una-email");
    await submit(page);

    await expect(page.locator("#contact-email:invalid")).toBeFocused();
    expect(calls.count).toBe(0);
    expect(await dataLayerEvents(page, "generate_lead")).toEqual([]);
  });

  test("honeypot compilato: nessun invio e nessun evento", async ({ page }) => {
    const calls = await mockContact(page, "success");
    await page.goto("/contatti/");
    await fillForm(page);
    await page.locator("#bot-field").evaluate((field: HTMLInputElement) => {
      field.value = "bot";
    });
    await submit(page);
    await page.waitForTimeout(300);

    await expect(page.locator("#success-message")).toBeHidden();
    expect(calls.count).toBe(0);
    expect(await dataLayerEvents(page, "generate_lead")).toEqual([]);
  });
});

test.describe("contact_click", () => {
  for (const path of ["/prova-gratuita/", "/contatti/"]) {
    test(`${path}: WhatsApp apre la chat e invia l'evento`, async ({ page }) => {
      await page.goto(path);
      const popup = page.waitForEvent("popup");
      await page.locator('a[href*="wa.me/"]').first().click();
      await popup;

      expect(await dataLayerEvents(page, "contact_click")).toEqual([
        { event: "contact_click", contact_method: "whatsapp" },
      ]);
    });

    for (const { scheme, method } of [
      { scheme: "tel:", method: "phone" },
      { scheme: "mailto:", method: "email" },
    ]) {
      test(`${path}: ${scheme} invia l'evento senza bloccare il link`, async ({ page }) => {
        await page.goto(path);
        await page.evaluate(() => {
          window.addEventListener("click", (event) => {
            document.body.dataset.prevented = String(event.defaultPrevented);
          });
        });
        await page.locator(`a[href^="${scheme}"]`).first().click();

        await expect(page.locator("body")).toHaveAttribute("data-prevented", "false");
        expect(await dataLayerEvents(page, "contact_click")).toEqual([
          { event: "contact_click", contact_method: method },
        ]);
      });
    }
  }

  test("clic su un elemento dentro il link: evento inviato", async ({ page }) => {
    await page.goto("/contatti/");
    await page.locator('a[href^="tel:"]').first().evaluate((link) => {
      link.innerHTML = "<span id='inner'>Chiama</span>";
    });
    await page.locator("#inner").click();

    expect(await dataLayerEvents(page, "contact_click")).toEqual([
      { event: "contact_click", contact_method: "phone" },
    ]);
  });

  test("altri link: nessun evento", async ({ page }) => {
    await page.goto("/prova-gratuita/");
    await page.locator('a[href="#richiesta"]').first().click();

    expect(await dataLayerEvents(page, "contact_click")).toEqual([]);
  });
});
