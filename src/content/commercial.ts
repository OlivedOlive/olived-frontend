/**
 * Commercial facts the team updates by hand: the harvest box on the home page, the files buyers
 * can download. Change a value here and redeploy.
 */
export const commercial = {
  harvest: {
    /** The olive season shown in the box, e.g. "2026/27". */
    season: "2026/27",
    /** "in-progress" while olives are picked (about October to February), then "complete". */
    status: "in-progress" as "in-progress" | "complete",
    /** Extra virgin olive oil available to sell, in tonnes. null shows "Confirmed within 24 h". */
    availableTonnes: null as number | null,
    /** When the next shipment leaves, as you want it written (e.g. "January 2027"). null shows "Confirmed within 24 h". */
    nextShipment: null as string | null,
  },

  /** Files in public/downloads. The catalogue is the B2B catalogue 2026 without its price page (page 8). */
  catalogue: { href: "/downloads/olived-b2b-catalogue-2026.pdf", size: "5 MB" },
  /** Specification sheets, one PDF per language and grade: npm run spec-sheets (dev server running). */
  specSheetHref: (locale: string, grade: string) => `/downloads/spec-sheets/${locale}-${grade}.pdf`,
};
