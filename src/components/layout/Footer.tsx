import Image from "next/image";
import Link from "next/link";
import logoWhite from "@/assets/images/logo-olived-white.png";
import { MailIcon, PhoneIcon, PinIcon } from "@/components/icons";
import { getPageContext } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { childrenOf, routeAt } from "@/lib/routes";
import { site } from "@/lib/site";
import { CopyrightYear } from "./CopyrightYear";

/** The footer is the site map: each service and proof section with all its pages (lib/routes.ts). */
const FOOTER_SECTIONS = ["/bulk-olive-oil", "/packaged-products", "/private-label", "/quality", "/maison"];

// Social links and the Privacy / Terms pages are intentionally absent until they exist
// (the static site linked them to "#"). Add them here once real URLs are available.
export async function Footer() {
  const { t, names, href } = await getPageContext();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid footer-grid-sitemap">
          <div className="footer-brand">
            <div className="logo">
              <Image src={logoWhite} alt="OLIVED" className="h-11 w-auto" />
            </div>
            <p className="footer-brand-desc">{t.footer.tagline}</p>
          </div>

          {FOOTER_SECTIONS.map((path) => {
            const section = routeAt(path)!;
            return (
              <nav key={path} aria-label={routeName(section, names).name}>
                <h4 className="footer-col-title">
                  <Link href={href(path)}>{routeName(section, names).name}</Link>
                </h4>
                <div className="footer-links">
                  {childrenOf(path).map((r) => (
                    <Link key={r.path} href={href(r.path)}>{routeName(r, names).name}</Link>
                  ))}
                </div>
              </nav>
            );
          })}

          <div>
            <h4 className="footer-col-title">{t.footer.contact}</h4>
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
            <div className="mt-5">
              <Link href={href("/contact")} className="btn btn-gold">
                {t.common.requestQuote}
              </Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © <CopyrightYear /> {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
