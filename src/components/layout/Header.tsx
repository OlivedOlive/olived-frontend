"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import logoWhite from "@/assets/images/logo-olived-white.png";
import logoBlack from "@/assets/images/logo-olived-black.png";
import { localizeHref, stripLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { MenuLink, Menus } from "@/lib/menu";
import type { SearchItem, SearchLabels } from "@/lib/search";
import { navItems, orzetaSite } from "@/lib/site";
import { MenuIcon } from "./MenuIcon";
import { LanguageSwitch } from "./LanguageSwitch";
import { SiteSearch } from "./SiteSearch";
import { ThemeToggle } from "./ThemeToggle";

/** The menu item a page belongs to: the subject it sits under, else the first that lists it. */
function subjectOf(pathname: string): string | undefined {
  const under = (base: string) => pathname === base || pathname.startsWith(`${base}/`);
  if (under("/buyers")) return "/solutions";
  const own = navItems.find((item) => under(item.href));
  const listed = navItems.find((item) => [...item.links, ...item.tools].some((l) => under(l.split("#")[0]!)));
  return (own ?? listed ?? (/^\/(bulk-olive-oil|packaged-products|private-label)$/.test(pathname) ? navItems[0] : undefined))?.href;
}

export function Header({
  locale,
  t,
  menus,
  toolsLabel,
  search,
}: {
  locale: Locale;
  t: Dictionary["common"];
  menus: Menus;
  /** The name of the menu's second group. */
  toolsLabel: string;
  search: { items: SearchItem[]; labels: SearchLabels; suggested: string[] };
}) {
  // A main page the director hid or closed has no menu.
  const items = navItems.filter((item) => item.href === "/contact" || menus[item.href]);
  const fullPath = usePathname();
  // Menu state is keyed on the full path, so switching language also closes it.
  const pathname = stripLocale(fullPath);
  const href = (path: string) => localizeHref(locale, path);
  const [scrolled, setScrolled] = useState(false);
  // The menu remembers the route it was opened on, so any navigation closes it.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === fullPath;
  const toggleRef = useRef<HTMLButtonElement>(null);
  // The open drop-down: the item it belongs to and the route it was opened on (navigating closes it).
  const [dropdown, setDropdown] = useState<{ item: string; on: string } | null>(null);
  const openItem = dropdown?.on === fullPath ? dropdown.item : null;
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const openDropdown = (item: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setDropdown({ item, on: fullPath });
  };
  const closeDropdownSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setDropdown(null), 160);
  };

  // An open drop-down closes on Escape and on a click outside the menu.
  useEffect(() => {
    if (!openItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // The closed panel cannot keep the focus: it goes back to the button that opened it.
      const open = navRef.current?.querySelector(".nav-group.is-open");
      if (open?.contains(document.activeElement)) open.querySelector<HTMLElement>(".nav-caret")?.focus();
      setDropdown(null);
    };
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setDropdown(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [openItem]);
  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);
  const overlayRef = useRef<HTMLDivElement>(null);

  const isHome = pathname === "/";
  const onFilm = pathname === "/maison";
  const subject = subjectOf(pathname);
  // The open section of the phone menu: the page's own subject, or the solutions, until one is picked.
  const [section, setSection] = useState<{ item: string | null; on: string } | null>(null);
  const openSection = section?.on === fullPath ? section.item : subject && menus[subject] ? subject : items[0]!.href;
  // On the home page the quote form is on the page itself.
  const quoteHref = isHome ? "#quote" : href("/contact");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback((restoreFocus: boolean) => {
    setMenuOpenOn(null);
    if (restoreFocus) toggleRef.current?.focus();
  }, [setMenuOpenOn]);

  // Lock page scroll, move focus into the menu, close on Escape.
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    overlayRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu(true);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, closeMenu]);

  // Basic focus trap inside the open menu.
  const onOverlayKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !overlayRef.current) return;
    // Closed sections keep their links in the page: they do not take the focus.
    const focusable = [...overlayRef.current.querySelectorAll<HTMLElement>("a, button")].filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    // Every step is made here: with the Tab key, Safari jumps over links and would leave the menu.
    e.preventDefault();
    const at = focusable.indexOf(document.activeElement as HTMLElement);
    const next = e.shiftKey ? (at <= 0 ? focusable.length : at) - 1 : (at + 1) % focusable.length;
    focusable[next]!.focus();
  };

  const headerClass = [
    // Pages open on the light page colour, so the header uses its dark-text variant; on the Company page,
    // which opens with a full-screen photo, it lies on the photo, in light text, until the page scrolls.
    "site-header",
    onFilm ? "is-on-film" : "site-header-light",
    scrolled && "is-scrolled",
    menuOpen && "is-menu-open",
    openItem && "is-dropdown-open",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className={headerClass} id="site-header">
        <div className="container-wide">
          <div className="header-inner">
            <Link href={href("/")} className="logo" aria-label={t.homeLink}>
              <Image src={logoWhite} alt="OLIVED" className="logo-light" loading="eager" />
              <Image src={logoBlack} alt="" className="logo-dark" loading="eager" />
            </Link>

            <nav className="main-nav" aria-label={t.mainNavigation} ref={navRef}>
              {items.map((item) => {
                const current = pathname === item.href;
                // A subject's pages keep its menu item highlighted.
                const active = subject === item.href;
                const menu = menus[item.href];
                const link = (
                  <Link
                    href={href(item.href)}
                    className={active ? "nav-item active" : "nav-item"}
                    aria-current={current ? "page" : active ? "true" : undefined}
                    onClick={(e) => {
                      // On touch screens (no hover) the first tap opens the drop-down, the second follows the link.
                      if (menu && openItem !== item.href && window.matchMedia("(hover: none)").matches) {
                        e.preventDefault();
                        openDropdown(item.href);
                      }
                    }}
                  >
                    {t.nav[item.key]}
                  </Link>
                );
                if (!menu) return <span key={item.href} className="nav-group">{link}</span>;
                const open = openItem === item.href;
                const panelId = `nav-panel-${item.key}`;
                return (
                  <div
                    key={item.href}
                    className={open ? "nav-group has-menu is-open" : "nav-group has-menu"}
                    onMouseEnter={() => openDropdown(item.href)}
                    onMouseLeave={closeDropdownSoon}
                  >
                    {link}
                    <button
                      type="button"
                      className="nav-caret"
                      aria-expanded={open}
                      aria-controls={panelId}
                      aria-label={`${t.nav[item.key]}: ${menu.overview.label}`}
                      onClick={() => (open ? setDropdown(null) : openDropdown(item.href))}
                    >
                      <svg viewBox="0 0 10 6" aria-hidden="true">
                        <path d="M1 1l4 4 4-4" />
                      </svg>
                    </button>
                    <div className={menu.tools.length > 0 ? "nav-panel is-wide" : "nav-panel"} id={panelId} inert={!open}>
                      <div className="nav-panel-inner">
                        <Link href={menu.overview.href} className="nav-panel-overview" onClick={() => setDropdown(null)}>
                          <span className="nav-panel-chip">{menu.overview.label}</span>
                          <strong>{menu.overview.name}</strong>
                          <span className="nav-panel-text">{menu.overview.text}</span>
                          <i aria-hidden="true">→</i>
                        </Link>
                        {menu.tools.length > 0 ? (
                          <div className="nav-panel-groups" data-size={menu.tools.length > 8 ? "many" : menu.tools.length < 4 ? "few" : undefined}>
                            <div>
                              <span className="nav-panel-group-title" id={`${panelId}-main`}>{t.nav[item.key]}</span>
                              <PanelLinks links={menu.links} current={fullPath} labelledBy={`${panelId}-main`} onPick={() => setDropdown(null)} />
                            </div>
                            <div className="nav-panel-tools">
                              <span className="nav-panel-group-title" id={`${panelId}-tools`}>{toolsLabel}</span>
                              <PanelLinks links={menu.tools} current={fullPath} labelledBy={`${panelId}-tools`} onPick={() => setDropdown(null)} compact />
                            </div>
                          </div>
                        ) : (
                          <PanelLinks links={menu.links} current={fullPath} onPick={() => setDropdown(null)} />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              {/* The ORZETA brand's own website. */}
              <span className="nav-group">
                <a href={orzetaSite.href} target="_blank" rel="noopener" className="nav-item nav-item-external">
                  {t.nav.orzeta} <span aria-hidden="true">↗</span>
                </a>
              </span>
            </nav>

            <div className="header-actions">
              <SiteSearch {...search} />
              <LanguageSwitch locale={locale} label={t.language} />
              <ThemeToggle labels={{ label: t.themeLabel, light: t.themeLight, dark: t.themeDark, system: t.themeSystem }} />
              <Link href={quoteHref} className="btn btn-gold header-quote">
                {t.requestQuote}
              </Link>
              <button
                ref={toggleRef}
                type="button"
                className={menuOpen ? "mobile-toggle is-active" : "mobile-toggle"}
                aria-label={menuOpen ? t.closeMenu : t.openMenu}
                aria-expanded={menuOpen}
                aria-controls="mobile-nav-overlay"
                onClick={() => setMenuOpenOn(menuOpen ? null : fullPath)}
              >
                <span />
                <span />
                <span />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div
        ref={overlayRef}
        id="mobile-nav-overlay"
        className={menuOpen ? "mobile-nav-overlay is-open" : "mobile-nav-overlay"}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        onKeyDown={onOverlayKeyDown}
      >
        {items.map((item) => {
          const menu = menus[item.href];
          if (!menu) {
            return (
              <div key={item.href} className="mobile-nav-group">
                <Link
                  href={href(item.href)}
                  className={pathname === item.href ? "mobile-nav-link active" : "mobile-nav-link"}
                  aria-current={pathname === item.href ? "page" : undefined}
                  onClick={() => closeMenu(false)}
                >
                  {t.nav[item.key]}
                </Link>
              </div>
            );
          }
          const open = openSection === item.href;
          const id = `mobile-nav-${item.key}`;
          const list = (links: MenuLink[], compact: boolean, labelledBy?: string) => (
            <ul className={compact ? "is-compact" : undefined} aria-labelledby={labelledBy}>
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={fullPath === l.href ? "page" : undefined} onClick={() => closeMenu(false)}>
                    {compact && <MenuIcon path={l.path} />}
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          );
          const overview: MenuLink = { ...menu.links[0]!, href: menu.overview.href, name: menu.overview.label };
          return (
            <div key={item.href} className="mobile-nav-group">
              <button
                type="button"
                className={subject === item.href ? "mobile-nav-link active" : "mobile-nav-link"}
                aria-expanded={open}
                aria-controls={id}
                onClick={() => setSection({ item: open ? null : item.href, on: fullPath })}
              >
                {t.nav[item.key]}
                <svg viewBox="0 0 16 10" aria-hidden="true">
                  <path d="M1 1.5l7 7 7-7" />
                </svg>
              </button>
              <div className="mobile-nav-sub" id={id} hidden={!open}>
                {list([overview, ...menu.links], false)}
                {menu.tools.length > 0 && (
                  <>
                    <p id={`${id}-tools`}>{toolsLabel}</p>
                    {list(menu.tools, true, `${id}-tools`)}
                  </>
                )}
              </div>
            </div>
          );
        })}
        <div className="mobile-nav-group">
          <a href={orzetaSite.href} target="_blank" rel="noopener" className="mobile-nav-link" onClick={() => closeMenu(false)}>
            {t.nav.orzeta} <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="mobile-nav-cta">
          <Link href={quoteHref} className="btn btn-gold" onClick={() => closeMenu(false)}>
            {t.requestQuote}
          </Link>
        </div>
        <LanguageSwitch locale={locale} label={t.language} variant="menu" onNavigate={() => closeMenu(false)} />
      </div>
    </>
  );
}

/** The pages of a menu group; the compact form (the tools) has an icon in place of the photo. */
function PanelLinks({ links, current, labelledBy, compact, onPick }: { links: MenuLink[]; current: string; labelledBy?: string; compact?: boolean; onPick: () => void }) {
  return (
    <ul className={compact ? "nav-panel-links is-compact" : "nav-panel-links"} aria-labelledby={labelledBy}>
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} aria-current={current === l.href ? "page" : undefined} onClick={onPick}>
            {compact ? (
              <MenuIcon path={l.path} />
            ) : (
              <span className="nav-panel-thumb">
                <Image src={l.image} alt="" sizes="64px" />
              </span>
            )}
            <span>
              <strong>{l.name}</strong>
              <span className="nav-panel-text">{l.text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
