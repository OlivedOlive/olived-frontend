"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import worldDots from "@/assets/images/site/world-dots.svg";
import type { OrderRegion } from "@/content/buyer-tools";
import type { Locale } from "@/i18n/config";
import { countryName } from "@/lib/country-name";
import { loadPlaces, type Place, type Places } from "@/lib/map-places";

/**
 * The export map: land as dots, drawn from Natural Earth (public domain) on a flat grid of 350 degrees by 133.
 * The coloured regions are parts of the world, not a list of countries sold to.
 * A click on a point gives its region the green of OLIVED and shows the export pages of its countries. A click on any dot
 * names its country, with the state or province of a large one, and gives that country a colour of its own. Left alone,
 * the map goes from country to country in a random order.
 */
const [WIDTH, HEIGHT] = [350, 159.6];
const point = ([lon, lat]: readonly [number, number]) => [lon + 170, (77 - lat) * 1.2] as const;

const SFAX = point([10.8, 34.7]);
/** Where the line of each region ends. */
type RegionId = OrderRegion | "south" | "africa";
const PORTS: Record<RegionId, readonly [number, number]> = {
  americas: point([-74, 40.7]),
  europe: point([4.5, 52]),
  gulf: point([55.3, 25.2]),
  asia: point([121.5, 31]),
  oceania: point([151, -33.8]),
  south: point([-46.3, -24]),
  africa: point([3.4, 6.4]),
};
const place = ([x, y]: readonly [number, number]) => ({ left: `${(x / WIDTH) * 100}%`, top: `${(y / HEIGHT) * 100}%` });
const line = ([x, y]: readonly [number, number]) =>
  `M${SFAX[0]} ${SFAX[1]}Q${(SFAX[0] + x) / 2} ${Math.min(SFAX[1], y) - Math.abs(x - SFAX[0]) * 0.22} ${x} ${y}`;

/** How long the map stays on each country, and how many colours a country can take (.world-c0 … in site.css). */
const TOUR_STEP = 2600;
const COLOURS = 6;
/** The map moves on by itself this long after the mouse, or a finger, has left it. */
const REST = { mouse: 8000, touch: 20000 };

export type MapRegion = { id: RegionId; name: string; countries: { code: string; href: string; name: string }[] };

function PlaceName({ place: { code, state, at }, locale, kind }: { place: Place; locale: Locale; kind: "pick" | "over" }) {
  // The name opens towards the middle of the map, so it never leaves the screen.
  const side = at[0] > WIDTH * 0.7 ? " is-left" : at[0] < WIDTH * 0.3 ? " is-right" : "";
  return (
    <span className={`world-name is-${kind}${side}`} style={place(at)} aria-hidden="true">
      <span dir="auto">
        <strong>{countryName(code, locale)}</strong>
        {state && <em>{state}</em>}
      </span>
    </span>
  );
}

export function WorldMap({ regions, home, locale, quote, page, children }: { regions: MapRegion[]; home: string; locale: Locale; quote: string; page: string; children: ReactNode }) {
  const [active, setActive] = useState<RegionId | null>(regions[0]!.id);
  const [pick, setPick] = useState<Place | null>(null);
  const [over, setOver] = useState<Place | null>(null);
  const [places, setPlaces] = useState<Places | null>(null);
  const [seen, setSeen] = useState(false);
  const [touring, setTouring] = useState(true);
  const [colour, setColour] = useState(0);
  const map = useRef<HTMLDivElement>(null);
  const block = useRef<HTMLDivElement>(null);
  const rest = useRef(0);

  // The movement starts when the map comes on screen, and rests while it is away.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry!.isIntersecting), { threshold: 0.2 });
    observer.observe(map.current!);
    return () => observer.disconnect();
  }, []);

  /** A country takes a random colour, never the one before. */
  const show = useCallback((next: Place) => {
    setColour((last) => (last + 1 + Math.floor(Math.random() * (COLOURS - 1))) % COLOURS);
    setPick(next);
    setActive(null);
  }, []);

  // From country to country, in a random order, while the map is on screen and the visitor does not use it.
  useEffect(() => {
    if (!seen || !touring || !places || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let list: Place[] = [];
    const timer = window.setInterval(() => {
      // Tunisia has its own point and name.
      if (!list.length) list = places.shuffled().filter((next) => next.code !== "TN");
      show(list.shift()!);
    }, TOUR_STEP);
    return () => window.clearInterval(timer);
  }, [seen, touring, places, show]);

  // The names of the places, once the map is on screen.
  useEffect(() => {
    if (!seen || places) return;
    let gone = false;
    loadPlaces(locale).then((loaded) => !gone && setPlaces(loaded), () => {});
    return () => {
      gone = true;
    };
  }, [seen, places, locale]);

  const placeAt = (event: MouseEvent | PointerEvent) => {
    const box = map.current!.getBoundingClientRect();
    const scale = WIDTH / box.width;
    // A finger is wider than a mouse: at least 14 pixels around it.
    return places?.near((event.clientX - box.left) * scale, (event.clientY - box.top) * scale, Math.max(2, 14 * scale)) ?? null;
  };
  const choose = (region: RegionId) => {
    setPick(null);
    setActive(region);
  };
  const dots = useMemo(() => (pick && places ? places.dots(pick) : null), [pick, places]);
  const picked = pick && { name: countryName(pick.code, locale), page: regions.flatMap((r) => r.countries).find((c) => c.code === pick.code) };
  const stop = () => {
    window.clearTimeout(rest.current);
    setTouring(false);
  };
  const resume = (after: number) => {
    window.clearTimeout(rest.current);
    rest.current = window.setTimeout(() => {
      const used = block.current?.matches(":has(:focus-visible)") || (matchMedia("(hover: hover)").matches && block.current?.matches(":hover"));
      if (!used) setTouring(true);
    }, after);
  };
  useEffect(() => () => window.clearTimeout(rest.current), []);
  return (
    <div ref={block} className={`world-block world-c${colour}`} onPointerEnter={stop} onPointerDown={stop} onFocus={stop}
      onPointerLeave={(event) => resume(event.pointerType === "mouse" ? REST.mouse : REST.touch)} onBlur={() => resume(REST.mouse)}>
      <div className="world-stage">
        <div
          ref={map}
          className={`world${seen ? " world-on" : ""}${over ? " is-over" : ""}`}
          dir="ltr"
          onClick={(event) => {
            const found = placeAt(event);
            if (!found) return;
            setOver(null);
            show(found);
          }}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse") return;
            const found = event.target instanceof Element && event.target.closest("button") ? null : placeAt(event);
            if (found?.id !== over?.id) setOver(found?.id === pick?.id ? null : found);
          }}
          onPointerLeave={() => setOver(null)}
        >
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fill="none" aria-hidden="true">
            <use href={`${worldDots.src}#rest`} className="world-rest" />
            {regions.map(({ id }) => (
              <use key={id} href={`${worldDots.src}#${id}`} className={id === active ? "world-land is-active" : "world-land"} />
            ))}
            {dots && (
              <g key={pick!.code} className="world-picked">
                <path d={dots.country} />
                <path d={dots.state} className="world-state" />
              </g>
            )}
            {regions.map(({ id }, i) => (
              <g key={id} className={id === active ? "world-line is-active" : "world-line"} style={{ "--i": i } as CSSProperties}>
                <path pathLength={1} d={line(PORTS[id])} />
                <path pathLength={1} d={line(PORTS[id])} className="world-ship" />
              </g>
            ))}
          </svg>
          <span className="world-home" style={place(SFAX)}>
            <b dir="auto">{home}</b>
          </span>
          {regions.map(({ id, name }) => (
            <button key={id} type="button" className={`world-port world-port-${id}`} style={place(PORTS[id])} aria-pressed={id === active} aria-label={name}
              onClick={(event) => {
                event.stopPropagation();
                choose(id);
              }}
            >
              <b dir="auto">{name}</b>
            </button>
          ))}
          {over && <PlaceName place={over} locale={locale} kind="over" />}
          {pick && <PlaceName key={`${pick.id} ${colour}`} place={pick} locale={locale} kind="pick" />}
        </div>
        {children}
      </div>
      {/* All regions share one place, as high as the longest list: nothing moves below when the region changes. */}
      <div className="world-countries">
        {regions.map(({ id, name, countries }) => (
          <div key={id} className={id === active ? "is-active" : undefined}>
            <strong>{name}</strong>
            {countries.map((c) => (
              <Link key={c.href} href={c.href}>{c.name}</Link>
            ))}
            {!countries.length && <a href="#quote">{quote}</a>}
          </div>
        ))}
        <div className={pick ? "is-active world-choice" : "world-choice"} role="status" aria-live={touring ? "off" : "polite"}>
          {pick && picked && (
            <>
              <strong>{picked.name}</strong>
              {pick.state && <span>{pick.state}</span>}
              {picked.page && <Link href={picked.page.href}>{page}</Link>}
              <a href="#quote">{quote}</a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
