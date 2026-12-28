/// <reference types="astro/client" />
/// <reference types="@sanity/astro/module" />

interface Window {
  /** Coda di Google Tag Manager. */
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
}
