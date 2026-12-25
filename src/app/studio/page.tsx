import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import bottles from "@/assets/images/studio/bottles.jpg";
import { RedirectIfLoggedIn } from "@/components/studio/RedirectIfLoggedIn";
import { LanguageSwitcher } from "@/components/studio/LanguageSwitcher";
import { StudioMark } from "@/components/studio/StudioMark";
import { localizeHref } from "@/i18n/config";
import { getStudioI18n } from "@/lib/studio/i18n/server";

/** The line icon of each feature card, in the order of the catalog's landing.features. */
const FEATURE_ICONS = ["M4 6h16M4 12h16M4 18h10", "M5 12.5l4.2 4.2L19 7", "M12 3l8 4.5v9L12 21l-8-4.5v-9z"];

export default async function HomePage() {
  const { locale, m } = await getStudioI18n();
  const t = m.landing;
  return (
    <div className="studio-landing">
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>

      <header className="studio-landing-bar">
        <Link href="/studio" className="studio-brand" aria-label="OLIVED Studio">
          <StudioMark />
          <span className="studio-brand-name">OLIVED <span>Studio</span></span>
        </Link>
        <nav className="flex items-center gap-2" aria-label={t.accountNav}>
          <LanguageSwitcher />
          <Link href="/studio/login" className="studio-landing-link">{t.login}</Link>
          <Link href="/studio/register" className="studio-topbar-new">{t.register}</Link>
        </nav>
      </header>

      <main>
        <section className="studio-hero">
          <div className="studio-hero-text">
            <p className="studio-eyebrow"><span aria-hidden="true" />{t.eyebrow}</p>
            <h1>{t.titleStart}{locale === "ja" || locale.startsWith("zh") ? "" : " "}<em>{t.titleEnd}</em></h1>
            <p className="studio-hero-lead">{t.lead}</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/studio/register" className="studio-cta">{t.register} <span className="studio-arrow" aria-hidden="true">→</span></Link>
              <Link href="/studio/login" className="studio-cta-outline">{t.login}</Link>
            </div>
            <p className="studio-hero-quote">
              <a href={localizeHref(locale, "/private-label/logo-preview?label=ready#preview")}>↑ {t.uploadLabel}</a>
            </p>
            <p className="studio-hero-quote">
              {t.quoteNote} <a href={`${localizeHref(locale, "/contact")}?interest=privateLabel#enquiry`}>{t.quoteLink} <span className="studio-arrow" aria-hidden="true">→</span></a>
            </p>
            <ul className="studio-hero-points">
              {t.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </div>

          <div className="studio-hero-visual">
            <div className="studio-hero-photo">
              <Image src={bottles} alt={t.photoAlt} fill priority
                sizes="(min-width: 1024px) 46vw, 100vw" className="object-cover object-bottom" placeholder="blur" />
            </div>
            <div className="studio-float studio-float-a"><span className="studio-float-dot" />{t.floatChecklist}</div>
            <div className="studio-float studio-float-b"><span aria-hidden="true">▥</span> {t.floatBarcode}</div>
            <div className="studio-float studio-float-c"><span aria-hidden="true">↻</span> {t.float3d}</div>
          </div>
        </section>

        <section className="studio-landing-section" aria-labelledby="steps-title">
          <p className="studio-section-kicker">{t.stepsKicker}</p>
          <h2 id="steps-title">{t.stepsTitle}</h2>
          <ol className="studio-steps-grid">
            {t.steps.map((item, index) => (
              <li key={item.title}>
                <span className="studio-step-badge">{index + 1}</span>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="studio-landing-section" aria-labelledby="features-title">
          <p className="studio-section-kicker">{t.featuresKicker}</p>
          <h2 id="features-title">{t.featuresTitle}</h2>
          <div className="studio-features">
            {t.features.map((feature, index) => (
              <article key={feature.title} className="studio-feature">
                <span className="studio-feature-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d={FEATURE_ICONS[index]} /></svg>
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="studio-landing-cta">
          <div>
            <h2>{t.ctaTitle}</h2>
            <p>{t.ctaText}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/studio/register" className="studio-cta studio-cta-light">{t.register} <span className="studio-arrow" aria-hidden="true">→</span></Link>
            <Link href="/studio/login" className="studio-cta-outline studio-cta-outline-light">{t.login}</Link>
          </div>
        </section>
      </main>

      <footer className="studio-landing-foot">
        <span>{t.footer}</span>
        {/* The website is a different root layout, so this is a full page load in the visitor's language. */}
        <Link href="/">{m.common.backToWebsite}</Link>
      </footer>
    </div>
  );
}
