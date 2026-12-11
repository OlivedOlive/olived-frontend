"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import logoWhite from "@/assets/images/logo-olived-white.png";
import logoBlack from "@/assets/images/logo-olived-black.png";
import { localizeHref, stripLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Menus } from "@/lib/menu";
import type { SearchItem, SearchLabels } from "@/lib/search";
import { navItems, orzetaSite } from "@/lib/site";
import { LanguageSwitch } from "./LanguageSwitch";
import { SiteSearch } from "./SiteSearch";
import { ThemeToggle } from "./ThemeToggle";

/** "Get started" opens the OLIVED Studio sign-up (app/studio), which leads into the studio. */
const STUDIO_SIGN_UP = "/studio/register";

export function Header({
  locale,
  t,
  menus,
  search,
}: {
  locale: Locale;
  t: Dictionary["common"];
  menus: Menus;
  search: { items: SearchItem[]; labels: SearchLabels; suggested: string[] };
}) {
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
      if (e.key === "Escape") setDropdown(null);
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
  // On the home page the quote form is on the page itself.
  const quoteHref = isHome ? "#export-enquiry" : href("/contact");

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
    overlayRef.current?.querySelector("a")?.focus();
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
    const focusable = overlayRef.current.querySelectorAll<HTMLElement>("a, button");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const headerClass = [
    // Every page opens on the light page colour, so the header always uses its dark-text variant.
    "site-header site-header-light",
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
              <Image src={logoWhite} alt="OLIVED" className="logo-light" loading="eager" fetchPriority="high" />
              <Image src={logoBlack} alt="" className="logo-dark" loading="eager" />
            </Link>

            <nav className="main-nav" aria-label={t.mainNavigation} ref={navRef}>
              {navItems.map((item) => {
                const current = pathname === item.href;
                // A section's pages keep its menu item highlighted.
                const active = current || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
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
                    <div className="nav-panel" id={panelId} inert={!open}>
                      <div className="nav-panel-inner">
                        <Link href={menu.overview.href} className="nav-panel-overview" onClick={() => setDropdown(null)}>
                          <span className="nav-panel-chip">{menu.overview.label}</span>
                          <strong>{menu.overview.name}</strong>
                          <span className="nav-panel-text">{menu.overview.text}</span>
                          <i aria-hidden="true">→</i>
                        </Link>
                        <ul className="nav-panel-links">
                          {menu.links.map((l) => (
                            <li key={l.href}>
                              <Link
                                href={l.href}
                                aria-current={fullPath === l.href ? "page" : undefined}
                                onClick={() => setDropdown(null)}
                              >
                                <span className={l.bottle ? "nav-panel-thumb is-bottle" : "nav-panel-thumb"}>
                                  <Image src={l.image} alt="" sizes="64px" />
                                </span>
                                <span>
                                  <strong>{l.name}</strong>
                                  <span className="nav-panel-text">{l.text}</span>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
              <a href={orzetaSite.href} target="_blank" rel="noopener" className="nav-item nav-item-external">
                {t.nav[orzetaSite.key]}
                <span aria-hidden="true">↗</span>
              </a>
            </nav>

            <div className="header-actions">
              <SiteSearch {...search} />
              <LanguageSwitch locale={locale} label={t.language} />
              <ThemeToggle labels={{ label: t.themeLabel, light: t.themeLight, dark: t.themeDark, system: t.themeSystem }} />
              <Link href={quoteHref} className="btn btn-outline-light">
                {t.requestQuote}
              </Link>
              <Link href={STUDIO_SIGN_UP} className="btn btn-gold">
                {t.getStarted}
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
        {navItems.map((item) => (
          <div key={item.href} className="mobile-nav-group">
            <Link
              href={href(item.href)}
              className={pathname === item.href ? "mobile-nav-link active" : "mobile-nav-link"}
              onClick={() => closeMenu(false)}
            >
              {t.nav[item.key]}
            </Link>
            {menus[item.href] && (
              <ul className="mobile-nav-sub">
                {menus[item.href]!.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} aria-current={fullPath === l.href ? "page" : undefined} onClick={() => closeMenu(false)}>
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
        <a href={orzetaSite.href} target="_blank" rel="noopener" className="mobile-nav-link" onClick={() => closeMenu(false)}>
          {t.nav[orzetaSite.key]} <span aria-hidden="true">↗</span>
        </a>
        <div className="mobile-nav-cta">
          <Link href={quoteHref} className="btn btn-primary" onClick={() => closeMenu(false)}>
            {t.requestQuote}
          </Link>
          <Link href={STUDIO_SIGN_UP} className="btn btn-gold" onClick={() => closeMenu(false)}>
            {t.getStarted}
          </Link>
        </div>
        <LanguageSwitch locale={locale} label={t.language} variant="menu" onNavigate={() => closeMenu(false)} />
      </div>
    </>
  );
}
