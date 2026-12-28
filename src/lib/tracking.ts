// Eventi per GTM. Mai dati personali qui dentro: solo percorso della pagina e categorie fisse.

type Course = "sub" | "apnea" | "generico";
type ContactMethod = "whatsapp" | "phone" | "email";

const courseByCampaign: Record<string, Course> = {
  "Prova gratuita - Subacquea": "sub",
  "Prova gratuita - Apnea": "apnea",
};

function pushEvent(event: Record<string, string>) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(event);
}

/** Da chiamare solo dopo un invio riuscito, con il valore del campo `campaign` inviato. */
export function trackLead(campaign: FormDataEntryValue | null) {
  pushEvent({
    event: "generate_lead",
    form_location: window.location.pathname,
    course: courseByCampaign[String(campaign)] ?? "generico",
  });
}

function getContactMethod(link: HTMLAnchorElement): ContactMethod | undefined {
  if (link.protocol === "tel:") return "phone";
  if (link.protocol === "mailto:") return "email";
  if (link.hostname === "wa.me") return "whatsapp";
  return undefined;
}

/** Un solo listener per tutti i link di contatto, anche quelli che arrivano da Sanity. */
export function trackContactClicks() {
  document.addEventListener("click", (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    const contactMethod = link && getContactMethod(link);
    if (contactMethod) pushEvent({ event: "contact_click", contact_method: contactMethod });
  });
}
