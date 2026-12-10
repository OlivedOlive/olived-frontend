import { figures } from "@/content/catalog";
import { locales, type Locale } from "@/i18n/config";
import { orzetaSite, site } from "@/lib/site";
import { JsonLd } from "./blocks";

/**
 * Who OLIVED is, on every page: the Organization and the WebSite, with stable @ids that each
 * page's own structured data points to (see SubPage). One description of the company, everywhere.
 */
export function SiteJsonLd({ locale, description }: { locale: Locale; description: string }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": `${site.url}/#organization`,
            name: site.name,
            url: `${site.url}/`,
            logo: `${site.url}/apple-touch-icon.png`,
            description,
            // OLIVED was founded in 2006; the family's olive growing goes back to 1916.
            foundingDate: String(figures.exportingSince),
            address: {
              "@type": "PostalAddress",
              streetAddress: site.address.street,
              addressLocality: site.address.city,
              addressCountry: site.address.countryCode,
            },
            email: site.email,
            telephone: "+216-92-300-800",
            contactPoint: {
              "@type": "ContactPoint",
              telephone: "+216-92-300-800",
              email: site.email,
              contactType: "sales",
              availableLanguage: [...locales],
            },
            brand: { "@type": "Brand", name: "ORZETA", url: orzetaSite.href },
            knowsAbout: ["Extra virgin olive oil", "Bulk olive oil export", "Private label olive oil", "Olive oil labelling"],
          },
          {
            "@type": "WebSite",
            "@id": `${site.url}/#website`,
            url: `${site.url}/`,
            name: site.name,
            inLanguage: locale,
            publisher: { "@id": `${site.url}/#organization` },
          },
        ],
      }}
    />
  );
}
