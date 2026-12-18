import { text } from "@/lib/i18n";

export const LABELS = text(
  {
    status: { REQUESTED: "Requested", PROPOSAL: "Proposal", ACTIVE: "In progress", REVIEW: "In review", COMPLETED: "Completed", PAUSED: "Paused" },
    type: { WEBSITE: "Website", SHOP: "Online shop", PLATFORM: "Platform", AUTOMATION: "Automation & AI", OTHER: "Other" },
    milestone: { UPCOMING: "Upcoming", IN_PROGRESS: "In progress", DONE: "Done" },
    request: { OPEN: "Open", IN_PROGRESS: "In progress", DONE: "Done" },
    priority: { LOW: "Low", NORMAL: "Normal", HIGH: "High" },
    priorityTag: { LOW: "Low priority", NORMAL: "Normal priority", HIGH: "High priority" },
    deleteReason: {
      NOT_NEEDED: "No longer needed",
      MISTAKE: "Created by mistake",
      ELSEWHERE: "Going another way",
      LATER: "Maybe later",
      DUPLICATE: "Duplicate project",
      CANCELLED: "Cancelled by the client",
      NOT_FIT: "Not a fit for the studio",
    },
    invoice: { OPEN: "Open", PAID: "Paid" },
  },
  {
    status: { REQUESTED: "Angefragt", PROPOSAL: "Angebot", ACTIVE: "In Arbeit", REVIEW: "Zur Prüfung", COMPLETED: "Abgeschlossen", PAUSED: "Pausiert" },
    type: { WEBSITE: "Website", SHOP: "Onlineshop", PLATFORM: "Plattform", AUTOMATION: "Automatisierung & KI", OTHER: "Etwas anderes" },
    milestone: { UPCOMING: "Geplant", IN_PROGRESS: "In Arbeit", DONE: "Erledigt" },
    request: { OPEN: "Offen", IN_PROGRESS: "In Arbeit", DONE: "Erledigt" },
    priority: { LOW: "Niedrig", NORMAL: "Normal", HIGH: "Hoch" },
    priorityTag: { LOW: "Niedrige Priorität", NORMAL: "Normale Priorität", HIGH: "Hohe Priorität" },
    deleteReason: {
      NOT_NEEDED: "Nicht mehr nötig",
      MISTAKE: "Versehentlich angelegt",
      ELSEWHERE: "Anderer Weg",
      LATER: "Vielleicht später",
      DUPLICATE: "Doppeltes Projekt",
      CANCELLED: "Vom Kunden abgesagt",
      NOT_FIT: "Passt nicht zum Studio",
    },
    invoice: { OPEN: "Offen", PAID: "Bezahlt" },
  },
);

export const BUDGET_LABELS = text<Record<string, string>>(
  {},
  { "Under €5k": "Unter € 5.000", "€5k–15k": "€ 5.000–15.000", "€15k–40k": "€ 15.000–40.000", "€40k+": "Über € 40.000" },
);

export const TYPE_TEXT = text<Record<string, { summary: string; description: string }>>(
  {
    WEBSITE: {
      summary: "Company sites and portfolios, with a contact form, booking calendar and a CMS you can update yourself.",
      description:
        "People visit to learn about you and get in touch. Company sites and portfolios, with a contact form or booking calendar, and a CMS you or your team can use without a developer.",
    },
    SHOP: {
      summary: "A full website with a shop built in. People browse and buy products, services, downloads or vouchers.",
      description:
        "A full website with a shop built in. People browse and buy products, services, downloads or vouchers, and you manage orders, stock and payments in one place, without extra tools.",
    },
    PLATFORM: {
      summary: "Software your customers or your team log in to. Learning platforms, client portals, dashboards, internal tools.",
      description:
        "Software your customers or your team log in to. Learning platforms, client portals, dashboards and internal tools, with accounts, payments and an admin that lets you run it all yourself.",
    },
    AUTOMATION: {
      summary: "Integrate AI into how your business works. Forms into PDFs, connected tools, less manual work.",
      description:
        "Integrate AI into how your business works. Forms into PDFs, connected tools and assistants that read, sort and write, so you and your team spend less time on manual work.",
    },
    OTHER: {
      summary: "Something else, or you’re not sure yet. Describe it in a few words.",
      description: "Something else, or you’re not sure yet. Describe it in a few words.",
    },
  },
  {
    WEBSITE: {
      summary: "Firmenwebsites und Portfolios mit Kontaktformular, Buchungskalender und einem CMS, das Sie selbst pflegen.",
      description:
        "Hier lernt man Sie kennen und nimmt Kontakt auf. Firmenwebsites und Portfolios mit Kontaktformular oder Buchungskalender und einem CMS, das Sie und Ihr Team ohne technische Hilfe bedienen.",
    },
    SHOP: {
      summary: "Eine vollständige Website mit integriertem Shop für Produkte, Dienstleistungen, Downloads oder Gutscheine.",
      description:
        "Eine vollständige Website mit integriertem Shop. Verkaufen Sie Produkte, Dienstleistungen, Downloads oder Gutscheine und verwalten Sie Bestellungen, Lager und Zahlungen an einem Ort, ohne zusätzliche Tools.",
    },
    PLATFORM: {
      summary: "Software, in die sich Ihre Kundschaft oder Ihr Team einloggt: Lernplattformen, Kundenportale, Dashboards, interne Tools.",
      description:
        "Software, in die sich Ihre Kundschaft oder Ihr Team einloggt. Lernplattformen, Kundenportale, Dashboards und interne Tools mit Benutzerkonten, Zahlungen und einem Adminbereich, über den Sie alles selbst steuern.",
    },
    AUTOMATION: {
      summary: "KI in Ihre Abläufe integrieren: Formulare werden zu PDFs, Tools arbeiten zusammen, Handarbeit fällt weg.",
      description:
        "KI dort, wo sie Ihnen Arbeit abnimmt. Formulare werden zu PDFs, Tools arbeiten zusammen, und Assistenten lesen, sortieren und schreiben, damit Sie und Ihr Team weniger Zeit mit Handarbeit verbringen.",
    },
    OTHER: {
      summary: "Etwas anderes, oder noch nicht sicher? Beschreiben Sie es in ein paar Worten.",
      description: "Etwas anderes, oder noch nicht sicher? Beschreiben Sie es in ein paar Worten.",
    },
  },
);
