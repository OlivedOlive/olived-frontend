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
  {
    href: "/solutions",
    key: "solutions",
    links: ["/bulk-olive-oil", "/packaged-products", "/private-label"],
    tools: ["/private-label/label-design", "/packaged-products/distributors", "/bulk-olive-oil/calculator"],
  },
  {
    href: "/global-export",
    key: "export",
    links: ["/bulk-olive-oil/formats", "/bulk-olive-oil/how-to-buy", "/quality/documents#export", "/private-label/markets"],
    tools: [],
  },
  {
    href: "/quality",
    key: "quality",
    links: ["/quality/certifications", "/quality/laboratory", "/quality/traceability", "/quality/documents#technical"],
    tools: [],
  },
  { href: "/maison", key: "maison", links: ["/maison#figures", "/maison#groves", "/maison#story", "/maison#request"], tools: [] },
  { href: "/contact", key: "contact", links: [], tools: [] },
] as const;

/** The ORZETA brand's own website, linked from the footer and the ORZETA pages; it opens in a new tab. */
export const orzetaSite = { href: "https://orzeta.com/", key: "orzeta" } as const;

/** Base URL of the olived-backend API. */
export const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");
