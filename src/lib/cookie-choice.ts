import { apiUrl } from "./site";

/**
 * The visitor's choice about the one optional cookie, SEEN: the date of their last visit, so the team
 * knows how many visitors come back. The other cookies (language, Studio login) are needed and not asked about.
 * Every cookie of the site is listed on /cookies: a new one is added there too.
 */
export const CHOICE_COOKIE = "olived_cookies";
export const SEEN_COOKIE = "olived_seen";
/** Asked again after six months. */
const KEEP_DAYS = 180;

/** `blocked`: the browser itself asks websites not to count its user, so nothing is asked. */
export type CookieChoice = "yes" | "no" | "none" | "blocked";

export const refusesCounting = () => navigator.doNotTrack === "1" || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

const read = (name: string) => document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1) ?? "";
const write = (name: string, value: string, days = KEEP_DAYS) => {
  document.cookie = `${name}=${value}; path=/; max-age=${days * 86_400}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
};

export function cookieChoice(): CookieChoice {
  if (refusesCounting()) return "blocked";
  const saved = read(CHOICE_COOKIE);
  return saved === "yes" || saved === "no" ? saved : "none";
}

const listeners = new Set<() => void>();
export function onCookieChoice(run: () => void) {
  listeners.add(run);
  return () => void listeners.delete(run);
}

export function chooseCookies(choice: "yes" | "no") {
  write(CHOICE_COOKIE, choice);
  if (choice === "yes") countReturn();
  else write(SEEN_COOKIE, "", 0);
  listeners.forEach((run) => run());
}

/** Once a day, and only for those who accepted: says "new" or "back", nothing else. */
export function countReturn() {
  if (cookieChoice() !== "yes") return;
  const today = new Date().toISOString().slice(0, 10);
  const last = read(SEEN_COOKIE);
  if (last === today) return;
  write(SEEN_COOKIE, today);
  fetch(`${apiUrl}/api/visits/return`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ back: last !== "" }), keepalive: true }).catch(() => {});
}
