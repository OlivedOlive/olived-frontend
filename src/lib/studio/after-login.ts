/** Pages a link from outside may ask for after logging in (?to=orders). Names only: an address in the link is never followed. */
const PAGES: Record<string, string> = { orders: "/studio/orders" };

export function afterLogin(to: string | string[] | null | undefined): string | null {
  return typeof to === "string" && Object.hasOwn(PAGES, to) ? PAGES[to] : null;
}
