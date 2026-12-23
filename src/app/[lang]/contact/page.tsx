import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import olivesHandCrate from "@/assets/images/story/olives-hand-crate.webp";
import { QuoteSection } from "@/components/forms/QuoteSection";
import { Band, Button, Tiles, UxPage } from "@/components/site/ui";
import { alternates } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getPageContext } from "@/lib/page-context";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: { absolute: t.meta.contact.title },
    description: t.meta.contact.description,
    alternates: alternates(locale, "/contact"),
  };
}

/**
 * Contact: the form comes first, beside the ways to reach the sales team. Links from the other
 * pages open it with the enquiry already described (?interest, grade, format, topic #enquiry).
 * Then the distribution partnership.
 */
export default async function ContactPage() {
  const { t, copy, href } = await getPageContext();
  const c = t.contact;

  return (
    <UxPage className="ux-contact-page">
      <QuoteSection
        source="contact"
        id="enquiry"
        as="h1"
        title={c.hero.title}
        text={copy.business.quote.text}
        aside={
          <dl className="ux-contact-info">
            <div>
              <dt>{c.info.email}</dt>
              <dd>
                <a href={`mailto:${site.email}`} dir="ltr">
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt>{c.info.phone}</dt>
              <dd>
                <a href={site.phoneHref} dir="ltr">
                  {site.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt>{copy.routes.bookCall.name}</dt>
              <dd>
                <Link href={href("/book-a-call")}>{copy.bookCall.formTitle} →</Link>
              </dd>
            </div>
            <div>
              <dt>{c.info.location}</dt>
              <dd>{t.common.address}</dd>
            </div>
            <div>
              <dt>{c.info.responseTime}</dt>
              <dd>{t.common.response}</dd>
            </div>
          </dl>
        }
      />

      <Band
        id="become-distributor"
        tone="card"
        tag={c.distributor.eyebrow}
        title={c.distributor.title}
        lead={c.distributor.text}
        side={<Button href={href("/packaged-products/distributors")} label={copy.routes.packagedDistributors.name} variant="ghost" />}
      >
        <div className="ux-feature">
          <div className="ux-feature-media">
            <Image src={olivesHandCrate} alt={c.distributor.imageAlt} fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <div className="ux-feature-copy ux-feature-plain">
            <Tiles columns={2} numbered items={c.distributor.benefits.map((b) => ({ title: b.title, text: b.text }))} />
          </div>
        </div>
      </Band>
    </UxPage>
  );
}
