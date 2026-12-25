/**
 * Sea time from Tunisia to the ports of the arrival tool (/global-export/shipping-times).
 *
 * Distances in nautical miles from Sfax, computed in December 2026 with the open-source "searoute"
 * library: `nm` the shortest way, `cape` around Africa for the ports beyond the Suez Canal. No
 * forwarder publishes times from Sfax, so the days are an estimate and the page says so. To be
 * checked by OLIVED with its forwarder.
 */
import { PRODUCTION_WEEKS, STEP_WEEKS, type OrderOffer, type OrderRegion } from "./buyer-tools";

export type Port = { id: string; name: string; country: string; region: OrderRegion; nm: number; cape?: number; near?: boolean };

export const PORTS: readonly Port[] = [
  { id: "genoa", name: "Genoa", country: "IT", region: "europe", nm: 690, near: true },
  { id: "marseille", name: "Marseille", country: "FR", region: "europe", nm: 731, near: true },
  { id: "valencia", name: "Valencia", country: "ES", region: "europe", nm: 806, near: true },
  { id: "istanbul", name: "Istanbul", country: "TR", region: "europe", nm: 1072, near: true },
  { id: "novorossiysk", name: "Novorossiysk", country: "RU", region: "europe", nm: 1535 },
  { id: "felixstowe", name: "Felixstowe", country: "GB", region: "europe", nm: 2375 },
  { id: "antwerp", name: "Antwerp", country: "BE", region: "europe", nm: 2428 },
  { id: "rotterdam", name: "Rotterdam", country: "NL", region: "europe", nm: 2431 },
  { id: "hamburg", name: "Hamburg", country: "DE", region: "europe", nm: 2700 },
  { id: "gdansk", name: "Gdansk", country: "PL", region: "europe", nm: 3275 },
  { id: "newyork", name: "New York", country: "US", region: "americas", nm: 4248 },
  { id: "montreal", name: "Montreal", country: "CA", region: "americas", nm: 4345 },
  { id: "santos", name: "Santos", country: "BR", region: "americas", nm: 5527 },
  { id: "houston", name: "Houston", country: "US", region: "americas", nm: 5822 },
  { id: "losangeles", name: "Los Angeles", country: "US", region: "americas", nm: 8404 },
  { id: "jeddah", name: "Jeddah", country: "SA", region: "gulf", nm: 1885, cape: 10962 },
  { id: "jebelali", name: "Jebel Ali (Dubai)", country: "AE", region: "gulf", nm: 4139, cape: 11030 },
  { id: "dammam", name: "Dammam", country: "SA", region: "gulf", nm: 4392, cape: 11283 },
  { id: "mumbai", name: "Mumbai", country: "IN", region: "asia", nm: 4239, cape: 10815 },
  { id: "singapore", name: "Singapore", country: "SG", region: "asia", nm: 6242, cape: 11838 },
  { id: "hongkong", name: "Hong Kong", country: "HK", region: "asia", nm: 7692, cape: 13134 },
  { id: "shanghai", name: "Shanghai", country: "CN", region: "asia", nm: 8410, cape: 13838 },
  { id: "busan", name: "Busan", country: "KR", region: "asia", nm: 8773, cape: 13618 },
  { id: "tokyo", name: "Tokyo", country: "JP", region: "asia", nm: 9188, cape: 13254 },
  { id: "sydney", name: "Sydney", country: "AU", region: "oceania", nm: 9535, cape: 12648 },
];

export type SeaRoute = "cape" | "suez";
export type Range = readonly [min: number, max: number];

const DAY = 86_400_000;
/** Container ships on these lines sail at 14 to 16 knots. */
const KNOTS = { fast: 16, slow: 14 };
/** Days in port on the way: loading, then one change of ship at worst. Shorter inside the Mediterranean. */
const PORT_DAYS = { min: 2, max: 14, near: 7 };
/** Clearance at arrival, when the documents are complete. */
export const CUSTOMS_DAYS: Range = [3, 7];
/** The oil is in the shops this long before the moment. */
export const SHELF_DAYS = 28;

/** Days at sea, fastest and slowest, for a distance. */
const seaDays = (nm: number, near = false): Range => [
  Math.ceil(nm / (KNOTS.fast * 24)) + PORT_DAYS.min,
  Math.ceil(nm / (KNOTS.slow * 24)) + (near ? PORT_DAYS.near : PORT_DAYS.max),
];
export const portDays = (port: Port, route: SeaRoute): Range => seaDays(route === "cape" ? port.cape ?? port.nm : port.nm, port.near);

/** Days from the confirmed order to the loading. The label's artwork comes before the filling. */
export const prepareDays = (offer: OrderOffer) => (STEP_WEEKS.order + (offer === "privateLabel" ? STEP_WEEKS.artwork : 0) + PRODUCTION_WEEKS[offer]) * 7;

/** First day of Ramadan (Umm al-Qura calendar); the moon can move it by a day. To be extended in 2030. */
const RAMADAN = ["2027-02-08", "2028-01-28", "2029-01-16", "2030-01-05", "2030-12-26"];
export const MOMENTS = ["ramadan", "christmas", "summer"] as const;
export type Moment = (typeof MOMENTS)[number];

const time = (day: string) => Date.parse(`${day}T00:00:00Z`);

/** The next moment that can still be reached, and the last day to order for it with the slowest ship. */
export function lastOrderDay(moment: Moment, today: string, days: number): { on: Date; order: Date } | null {
  const year = Number(today.slice(0, 4));
  const fixed = (end: string) => Array.from({ length: 4 }, (_, i) => `${year + i}-${end}`);
  const all = moment === "ramadan" ? RAMADAN : fixed(moment === "christmas" ? "12-25" : "06-01");
  for (const on of all) {
    const order = time(on) - (days + SHELF_DAYS) * DAY;
    if (order >= time(today)) return { on: new Date(time(on)), order: new Date(order) };
  }
  return null;
}

export const addDays = (day: string, days: number) => new Date(time(day) + days * DAY);
