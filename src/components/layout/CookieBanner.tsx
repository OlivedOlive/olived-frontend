"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import type { SiteCopy } from "@/content/copy";
import { chooseCookies, cookieChoice, onCookieChoice, type CookieChoice } from "@/lib/cookie-choice";

type Labels = Pick<SiteCopy["cookies"], "accept" | "refuse">;
const useChoice = () => useSyncExternalStore<CookieChoice | null>(onCookieChoice, cookieChoice, () => null);

/** The site's own buttons, the same size and side by side: refusing is as easy as accepting. */
function Buttons({ l }: { l: Labels }) {
  return (
    <div className="cookie-buttons">
      <button type="button" className="ux-button ux-button-secondary" onClick={() => chooseCookies("no")}>{l.refuse}</button>
      <button type="button" className="ux-button ux-button-primary" onClick={() => chooseCookies("yes")}>{l.accept}</button>
    </div>
  );
}

/** Asks once about the optional cookie, in a panel across the bottom, in the style of the pages. Not on the cookies page, which has the same buttons. */
export function CookieBanner({ l, more, href }: { l: Labels & Pick<SiteCopy["cookies"], "ask" | "title">; more: string; href: string }) {
  const choice = useChoice();
  if (usePathname() === href || choice !== "none") return null;
  return (
    <section className="ux cookie-banner" aria-label={more}>
      <div className="ux-wrap cookie-inner">
        <div>
          <p className="info-kicker">{more}</p>
          <p className="cookie-title">{l.title}</p>
        </div>
        <p>{l.ask} <Link href={href}>{more}</Link></p>
        <Buttons l={l} />
      </div>
    </section>
  );
}

/** On the cookies page: the choice made, and the buttons to change it. */
export function CookieSettings({ l }: { l: Labels & Pick<SiteCopy["cookies"], "state"> }) {
  const choice = useChoice();
  return (
    <div className="cookie-settings">
      <p role="status">{choice && l.state[choice]}</p>
      {choice !== "blocked" && <Buttons l={l} />}
    </div>
  );
}
