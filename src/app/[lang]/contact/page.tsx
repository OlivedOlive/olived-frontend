import type { Metadata } from "next";
import Image from "next/image";
import olivesHandCrate from "@/assets/images/story/olives-hand-crate.webp";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { Band, Button, Hero, Tiles, UxPage } from "@/components/site/ui";
import { coverOf } from "@/content/covers";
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
 * Contact: the enquiry form (pre-filled by links from the other pages: ?interest=…&topic=…#enquiry)
 * beside the ways to reach the export team, then becoming a distributor.
 */
export default async function ContactPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = t.contact;

  return (
    <UxPage>
      <Hero
        image={coverOf("/contact")}
        tag={c.hero.eyebrow}
        title={c.hero.title}
        lead={c.hero.lead}
        actions={[
          { href: "#enquiry", label: t.common.requestQuote },
          { href: "#become-distributor", label: t.common.becomeDistributor },
        ]}
        stats={[
          { value: c.info.responseValue, label: c.info.responseTime },
          { value: t.common.address, label: c.info.location },
        ]}
      />

      <Band id="write" n={1} tag={c.hero.eyebrow} title={t.common.requestQuote}>
        <div className="ux-contact">
          <dl className="ux-contact-info" data-rv-group>
            <div data-rv>
              <dt>{c.info.email}</dt>
              <dd>
                <a href={`mailto:${site.email}`} dir="ltr">
                  {site.email}
                </a>
              </dd>
            </div>
            <div data-rv>
              <dt>{c.info.phone}</dt>
              <dd>
                <a href={site.phoneHref} dir="ltr">
                  {site.phoneDisplay}
                </a>
              </dd>
            </div>
            <div data-rv>
              <dt>{c.info.location}</dt>
              <dd>{t.common.address}</dd>
            </div>
            <div data-rv>
              <dt>{c.info.responseTime}</dt>
              <dd>{c.info.responseValue}</dd>
            </div>
            <div data-rv>
              <dt>{c.info.markets}</dt>
              <dd>{c.info.marketsValue}</dd>
            </div>
            {/* Social links omitted until real LinkedIn / Instagram / Facebook URLs exist. */}
          </dl>
          <div className="ux-contact-form scroll-mt-[150px]" id="enquiry" data-rv>
            <EnquiryForm source="contact" t={t.form} />
          </div>
        </div>
      </Band>

      <Band
        id="become-distributor"
        n={2}
        tone="card"
        tag={c.distributor.eyebrow}
        title={c.distributor.title}
        lead={c.distributor.text}
        side={<Button href={href("/packaged-products/distributors")} label={copy.routes.packagedDistributors.name} variant="ghost" />}
      >
        <div className="ux-feature" data-rv>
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
