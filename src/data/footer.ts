import { pagesData } from "./pages";

interface FooterContent {
  legal: {
    form: string;
    registeredOffice: string;
    pec: string;
  };
  copyright: {
    affiliation: string;
  };
  policyLinks: { text: string; href: string }[];
  affiliationLogos: {
    src: string;
    alt: string;
    width: number;
    height: number;
    lightBackground?: boolean;
  }[];
}

export const footerData: FooterContent = {
  legal: {
    form: "Associazione Sportiva Dilettantistica",
    registeredOffice: "Sede legale: Via Andrea Costa 174, 40134 Bologna",
    pec: "PEC subnettuno@pec.it",
  },
  copyright: {
    affiliation: "Affiliato FIPSAS/CMAS • Riconosciuto CONI",
  },
  affiliationLogos: [
    {
      src: "/media/images/affiliations/fipsas.png",
      alt: "FIPSAS - Federazione Italiana Pesca Sportiva e Attività Subacquee",
      width: 213,
      height: 64,
    },
    {
      src: "/media/images/affiliations/cmas.png",
      alt: "CMAS - Confédération Mondiale des Activités Subaquatiques",
      width: 58,
      height: 64,
      // Logo blu scuro: serve un fondo chiaro sul footer
      lightBackground: true,
    },
  ],
  policyLinks: [
    { text: pagesData.safeguarding.shortTitle, href: pagesData.safeguarding.path },
    { text: "Privacy e cookie", href: "/privacy/" },
  ],
};
