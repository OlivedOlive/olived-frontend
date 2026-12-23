/** Single source of truth for company details used across pages, footer and JSON-LD. */
export const site = {
  name: "OLIVED",
  url: "https://olived.tn",
  email: "Contact@olived.tn",
  phoneDisplay: "+216 92 300 800",
  phoneHref: "tel:+21692300800",
  whatsappHref: "https://wa.me/21692300800",
  address: {
    street: "Rue Saltianya",
    city: "Sfax",
    country: "Tunisia",
    countryCode: "TN",
  },
  tagline: "Producer and exporter of Tunisian extra virgin olive oil. Home of the ORZETA brand.",
} as const;

/** Next.js replaces (not merges) openGraph per page, so pages that set their own must spread this. */
export const openGraphDefaults = (imageAlt: string) => ({
  type: "website" as const,
  siteName: site.name,
  images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: imageAlt }],
});

export const addressLine = `${site.address.street}, ${site.address.city}, ${site.address.country}`;

/**
 * The menu: five subjects and the quote button. Each drop-down lists its pages here, in order, so a
 * page can be offered where a buyer looks for it, whatever its place in the route tree
 * (lib/routes.ts). `tools` is a second, quieter group under the first. An address with a #category
 * opens that part of the document library (content/evidence.ts), or that section of the company page. Labels come from the dictionary
 * (common.nav[key]); hrefs get the language prefix.
 */
export const navItems = [
  { href: "/maison", key: "maison", links: ["/maison#figures", "/maison#groves", "/maison#story", "/maison#request"], tools: ["/company-presentation", "/book-a-call"] },
  {
    href: "/quality",
    key: "quality",
    links: ["/quality/traceability", "/quality/certifications", "/quality/laboratory", "/quality/documents#technical"],
    tools: ["/quality/grade-checker", "/quality/certificate-of-analysis", "/quality/check-a-lot"],
  },
  {
    href: "/bulk-olive-oil",
    key: "bulk",
    links: ["/bulk-olive-oil/formats", "/bulk-olive-oil/how-to-buy", "/bulk-olive-oil/calculator", "/market-prices"],
    tools: [
      "/bulk-olive-oil/container-planner", "/solutions/compare-offers", "/solutions/landed-cost", "/solutions/order-planner", "/solutions/supply-planner", "/bulk-olive-oil/purchase-specification",
      "/price-alert", "/market-report", "/harvest-watch", "/global-export/import-duties", "/global-export/duty-free-quotas", "/global-export/eu-quota-news",
      "/global-export/import-to-usa", "/global-export/tunisia-or-spain-for-usa", "/price-box",
    ],
  },
  {
    href: "/packaged-products",
    key: "brands",
    links: ["/packaged-products/distributors"],
    tools: [],
  },
  {
    href: "/private-label",
    key: "label",
    links: ["/private-label/how-it-works", "/private-label/packaging", "/private-label/organic", "/private-label/markets"],
    tools: ["/private-label/label-design", "/private-label/logo-preview", "/private-label/label-checker", "/private-label/white-label-or-private-label", "/solutions/shop-price", "/private-label/bottle-at-origin", "/private-label/eu-packaging-rules"],
  },
  { href: "/contact", key: "contact", links: [], tools: [] },
] as const;

/** Subjects that left the menu but keep their column in the footer site map. */
export const footerItems = [
  {
    href: "/solutions",
    key: "solutions",
    links: ["/bulk-olive-oil", "/packaged-products", "/private-label"],
    tools: [
      "/private-label/label-design", "/private-label/logo-preview", "/private-label/label-checker", "/packaged-products/distributors",
      "/bulk-olive-oil/calculator", "/bulk-olive-oil/container-planner", "/solutions/packaging-finder", "/solutions/order-planner",
      "/solutions/landed-cost", "/bulk-olive-oil/purchase-specification", "/private-label/bottle-at-origin", "/private-label/organic",
      "/private-label/eu-packaging-rules", "/quality/grade-checker", "/quality/certificate-of-analysis", "/quality/check-a-lot", "/sample-box",
      "/private-label/white-label-or-private-label", "/solutions/shop-price", "/solutions/supply-planner", "/solutions/compare-offers", "/book-a-call",
    ],
  },
  {
    href: "/global-export",
    key: "export",
    links: ["/bulk-olive-oil/formats", "/bulk-olive-oil/how-to-buy", "/quality/documents#export", "/private-label/markets"],
    tools: ["/guides", "/questions", "/glossary", "/tunisian-olive-oil", "/market-report", "/market-prices", "/price-alert", "/price-box", "/harvest-watch", "/global-export/import-duties", "/global-export/duty-free-quotas", "/global-export/eu-quota-news", "/global-export/import-to-usa", "/global-export/tunisia-or-spain-for-usa", "/company-presentation", "/trade-fairs", "/harvest-report", "/newsletter"],
  },
] as const;

/** The ORZETA brand's own website, linked from the footer and the ORZETA pages; it opens in a new tab. */
export const orzetaSite = { href: "https://orzeta.com/", key: "orzeta" } as const;

/** Each ORZETA bottle's page on the brand's website; the bottle cards of the ORZETA page open these in a new tab. */
export const orzetaProductPages: Record<string, string> = {
  "/packaged-products/sun": "https://orzeta.com/?p=sun",
  "/packaged-products/grove": "https://orzeta.com/?p=grove",
  "/packaged-products/organic": "https://orzeta.com/?p=organic",
};

/** Base URL of the olived-backend API. */
export const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");
