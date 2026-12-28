// Scelta sui cookie. Il default "denied" e la rilettura a ogni pagina stanno in Layout.astro,
// perché devono girare prima di Google Tag Manager.

/** Stessa chiave usata dallo script in testa a Layout.astro. */
const STORAGE_KEY = "cookie-consent";
/** Dopo sei mesi la scelta viene chiesta di nuovo. */
const DURATION_MS = 180 * 24 * 60 * 60 * 1000;

export interface ConsentChoice {
  analytics: boolean;
  marketing: boolean;
}

const state = (granted: boolean) => (granted ? "granted" : "denied");

/** La scelta salvata, oppure null se manca o è scaduta. */
export function readConsent(): ConsentChoice | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!saved || saved.expires <= Date.now()) return null;
    return {
      analytics: saved.consent.analytics_storage === "granted",
      marketing: saved.consent.ad_storage === "granted",
    };
  } catch {
    return null;
  }
}

export function saveConsent(choice: ConsentChoice) {
  const consent = {
    ad_storage: state(choice.marketing),
    ad_user_data: state(choice.marketing),
    ad_personalization: state(choice.marketing),
    analytics_storage: state(choice.analytics),
  };
  window.gtag?.("consent", "update", consent);
  if (!choice.analytics) deleteCookies("_ga");
  if (!choice.marketing) deleteCookies("_gcl");

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ expires: Date.now() + DURATION_MS, consent }));
  } catch {
    // Archiviazione bloccata dal browser: la scelta vale solo per questa pagina.
  }
}

/** Google scrive i cookie sul dominio principale: si prova a cancellarli su ogni livello. */
function deleteCookies(prefix: string) {
  const labels = window.location.hostname.split(".");
  const domains = labels.map((_, index) => `; domain=${labels.slice(index).join(".")}`);
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (!name.startsWith(prefix)) continue;
    for (const domain of ["", ...domains]) {
      document.cookie = `${name}=; path=/; max-age=0${domain}`;
    }
  }
}
