/** Single source of truth for company details used across pages, footer and JSON-LD. */
export const site = {
  name: "OLIVED",
  url: "https://olived.tn",
  email: "Contact@olived.tn",
  salesEmail: "sales@olived.tn",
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
  { href: "/maison", key: "maison", links: ["/maison#figures", "/maison#groves", "/maison#story", "/maison#request"], tools: ["/my-olived", "/maison/team", "/maison/film", "/company-presentation", "/tunisian-olive-oil/data", "/book-a-call"] },
  {
    href: "/quality",
    key: "quality",
    links: ["/quality/traceability", "/quality/certifications", "/quality/laboratory", "/quality/documents#technical"],
    tools: [
      "/quality/grade-checker", "/quality/certificate-of-analysis", "/quality/check-a-lot", "/quality/supplier-file",
      "/quality/mineral-oil-moah", "/quality/storage-and-shelf-life", "/guides/avoid-fake-olive-oil", "/quality/carbon-footprint",
    ],
  },
  {
    href: "/bulk-olive-oil",
    key: "bulk",
    links: ["/bulk-olive-oil/formats", "/bulk-olive-oil/how-to-buy", "/bulk-olive-oil/calculator", "/market-prices"],
    tools: [
      "/solutions/reserve-your-oil", "/bulk-olive-oil/container-planner", "/guides/safe-payment", "/solutions/compare-offers", "/solutions/landed-cost", "/solutions/order-planner", "/global-export/shipping-times", "/solutions/supply-planner", "/bulk-olive-oil/purchase-specification",
      "/price-alert", "/market-report", "/harvest-watch", "/global-export/import-duties", "/global-export/duty-free-quotas", "/global-export/eu-quota-news",
      "/global-export/import-to-usa", "/global-export/tunisia-or-spain-for-usa", "/global-export/import-to-china", "/global-export/import-to-brazil", "/global-export/import-to-uk", "/global-export/import-to-germany", "/price-box",
    ],
  },
  {
    href: "/packaged-products",
    key: "brands",
    links: ["/packaged-products/tins", "/packaged-products/pet", "/packaged-products/distributors"],
    tools: ["/solutions/taste-finder", "/packaged-products/sales-kit"],
  },
  {
    href: "/private-label",
    key: "label",
    links: ["/private-label/how-it-works", "/private-label/packaging", "/private-label/organic", "/private-label/markets"],
    tools: ["/private-label/label-design", "/private-label/logo-preview", "/private-label/label-checker", "/private-label/white-label-or-private-label", "/solutions/shop-price", "/private-label/bottle-at-origin", "/private-label/eu-packaging-rules", "/tender"],
  },
  { href: "/contact", key: "contact", links: [], tools: [] },
] as const;

/** The footer repeats the menu (navItems: each main page with its links); these main pages are not in the menu, so they get a line of their own. */
export const footerMore = ["/solutions", "/global-export", "/guides"] as const;

/** Every calculator, checker and guide, by subject: the list at /solutions#tools. */
export const toolGroups = [
  {
    href: "/bulk-olive-oil",
    links: [
      "/bulk-olive-oil/calculator", "/bulk-olive-oil/container-planner", "/solutions/packaging-finder", "/solutions/order-planner", "/solutions/supply-planner",
      "/solutions/landed-cost", "/solutions/compare-offers", "/solutions/reserve-your-oil", "/bulk-olive-oil/purchase-specification", "/guides/safe-payment", "/solutions/taste-finder", "/sample-box",
    ],
  },
  {
    href: "/private-label",
    links: [
      "/private-label/label-design", "/private-label/logo-preview", "/private-label/label-checker", "/private-label/white-label-or-private-label", "/private-label/organic",
      "/private-label/bottle-at-origin", "/private-label/eu-packaging-rules", "/solutions/shop-price", "/packaged-products/sales-kit", "/tender",
    ],
  },
  {
    href: "/quality",
    links: [
      "/quality/grade-checker", "/quality/certificate-of-analysis", "/quality/check-a-lot", "/quality/supplier-file",
      "/quality/mineral-oil-moah", "/quality/storage-and-shelf-life", "/quality/carbon-footprint", "/guides/avoid-fake-olive-oil",
    ],
  },
  {
    href: "/global-export",
    links: [
      "/global-export/shipping-times", "/global-export/import-duties", "/global-export/duty-free-quotas", "/global-export/eu-quota-news",
      "/global-export/import-to-usa", "/global-export/tunisia-or-spain-for-usa", "/global-export/import-to-canada", "/global-export/import-to-uk", "/global-export/import-to-germany",
      "/global-export/import-to-china", "/global-export/import-to-japan", "/global-export/import-to-brazil", "/global-export/import-to-saudi-arabia",
      "/global-export/import-to-france", "/global-export/import-to-italy", "/global-export/import-to-spain", "/global-export/import-to-netherlands", "/global-export/import-to-south-korea", "/global-export/import-to-uae",
    ],
  },
  {
    href: "/guides",
    links: [
      "/market-prices", "/price-alert", "/market-report", "/harvest-watch", "/harvest-report", "/price-box", "/newsletter",
      "/questions", "/glossary", "/tunisian-olive-oil", "/tunisian-olive-oil/data", "/trade-fairs", "/company-presentation",
    ],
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

/** Who made the website, named at the bottom of every page. */
export const developer = {
  name: "Sami Chatteli",
  email: "samichatteli@gmail.com",
  phoneDisplay: "+216 96 116 040",
  phoneHref: "tel:+21696116040",
  portfolios: ["https://sami-portfoli.netlify.app/", "https://chatteli-portfolio.netlify.app/"],
};
