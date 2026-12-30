import Image from "next/image";
import Link from "next/link";
import logoWhite from "@/assets/images/logo-olived-white.png";
import { MailIcon, PhoneIcon, PinIcon } from "@/components/icons";
import { getPageContext } from "@/lib/page-context";
import { linkName, routeName } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";
import { listedPages } from "@/lib/site-pages";
import { footerMore, navItems, orzetaSite, site } from "@/lib/site";
import { CopyrightYear } from "./CopyrightYear";
import { DeveloperButton } from "./DeveloperButton";

/** The company, then the menu again: each main page with the pages inside it. */
// The privacy and cookies pages are linked at the bottom. Social links and the Terms page are intentionally absent until they exist
// (the static site linked them to "#"). Add them here once real URLs are available.
export async function Footer() {
  const { t, names, href } = await getPageContext();
  const listed = await listedPages();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid footer-grid-sitemap">
          <div className="footer-brand">
            <div className="logo">
              <Image src={logoWhite} alt="OLIVED" className="w-auto" />
            </div>
            <p className="footer-brand-desc">{t.footer.tagline}</p>
            <div className="mt-5">
              <Link href={href("/contact")} className="btn btn-gold">
                {t.common.requestQuote}
              </Link>
            </div>
          </div>

          {navItems.filter((item) => item.href === "/contact" || listed(item.href)).map((item) => (
            <nav key={item.href} aria-label={t.common.nav[item.key]}>
              <h2 className="footer-col-title">
                <Link href={href(item.href)}>{t.common.nav[item.key]}</Link>
              </h2>
              {item.href === "/contact" ? (
                <>
                  <div className="footer-contact-line">
                    <PinIcon />
                    <span>{t.common.address}</span>
                  </div>
                  <div className="footer-contact-line">
                    <MailIcon />
                    <a href={`mailto:${site.email}`} dir="ltr">
                      {site.email}
                    </a>
                  </div>
                  <div className="footer-contact-line">
                    <PhoneIcon />
                    <a href={site.phoneHref} dir="ltr">
                      {site.phoneDisplay}
                    </a>
                  </div>
                </>
              ) : (
                <div className="footer-links">
                  {item.links.filter(listed).map((p) => (
                    <Link key={p} href={href(p)}>{linkName(p, names).name}</Link>
                  ))}
                </div>
              )}
            </nav>
          ))}
        </div>

        <div className="footer-more footer-links">
          {footerMore.filter(listed).map((p) => (
            <Link key={p} href={href(p)}>{routeName(routeAt(p)!, names).name}</Link>
          ))}
          {listed("/solutions") && <Link href={`${href("/solutions")}#tools`}>{names.copy.ui.menuTools}</Link>}
          <a href={orzetaSite.href} target="_blank" rel="noopener">
            {t.common.nav.orzeta} <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © <CopyrightYear /> {t.footer.rights}
          </p>
          <nav className="footer-legal" aria-label={names.copy.topics.privacy.name}>
            <Link href={`${href("/my-olived")}#install`}>{names.copy.topics.install.button}</Link>
            <Link href={href("/privacy")}>{names.copy.topics.privacy.name}</Link>
            <Link href={href("/cookies")}>{names.copy.routes.cookies.name}</Link>
            <DeveloperButton className="footer-developer"><i className="code-mark" aria-hidden="true" />{t.footer.developer.open}</DeveloperButton>
          </nav>
        </div>
      </div>
    </footer>
  );
}
