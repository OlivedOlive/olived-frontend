"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import worldDots from "@/assets/images/site/world-dots.svg";
import type { OrderRegion } from "@/content/buyer-tools";
import type { Locale } from "@/i18n/config";
import { countryName } from "@/lib/country-name";
import { loadPlaces, type Place, type Places } from "@/lib/map-places";
import { CountryPicker } from "./CountryPicker";

/**
 * The export map: land as dots, drawn from Natural Earth (public domain) on a flat grid of 350 degrees by 133.
 * The coloured regions are parts of the world, not a list of countries sold to.
 * A click on a point gives its region the green of OLIVED and shows the export pages of its countries. A click on any dot
 * names its country, with the state or province of a large one, and gives that country a colour of its own. Soon after,
 * the map goes on from country to country in a random order, in colours that match the one of the country pressed.
 * A field on it finds a country by its name.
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
const TOUR_STEP = 2500;
const COLOURS = 6;
/** The colours that match the one of the country pressed: its hue, turned by these degrees. */
const TURNS = [-70, -45, -22, 22, 45, 70];
/** The hues of the six colours, and the ones too near the gold of the map to be seen on it. */
const HUES = [127, 38, 228, 322, 167, 10];
const isGold = (hue: number) => hue > 48 && hue < 112;
/** A country with fewer dots than this gets a ring around it. */
const SMALL = 8;
/** The map moves on by itself this long after a click, and a finger has more time to swipe the pages of a country. */
const REST = 3000;
const REST_SWIPE = 15000;

type Tone = { base: number; turn: number; own: boolean };
/** The next country of the tour: any other colour, or one that matches once the visitor has pressed a country. */
const nextTone = ({ base, turn, own }: Tone): Tone => {
  if (!own) return { base: otherColour(base), turn: 0, own };
  const others = TURNS.filter((t) => t !== turn && !isGold((HUES[base]! + t + 360) % 360));
  return { base, turn: others[Math.floor(Math.random() * others.length)]!, own };
};
const otherColour = (last: number) => (last + 1 + Math.floor(Math.random() * (COLOURS - 1))) % COLOURS;

/** What people type for these, beside the name in their language, in English and the code. */
const SHORT: Record<string, string> = { US: "USA America", GB: "UK England Scotland Wales Britain", AE: "UAE Emirates Dubai", KR: "Korea", SA: "KSA", CZ: "Czech Republic", TR: "Turkey", NL: "Holland", CD: "DRC Congo", CI: "Ivory Coast", CV: "Cape Verde", SZ: "Swaziland", MM: "Burma" };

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

export function WorldMap({ regions, home, locale, quote, page, find, children }: {
  regions: MapRegion[]; home: string; locale: Locale; quote: string; page: string; find: { search: string; none: string }; children: ReactNode;
}) {
  const [active, setActive] = useState<RegionId | null>(regions[0]!.id);
  const [pick, setPick] = useState<Place | null>(null);
  const [over, setOver] = useState<Place | null>(null);
  const [places, setPlaces] = useState<Places | null>(null);
  const [seen, setSeen] = useState(false);
  const [touring, setTouring] = useState(true);
  const [tone, setTone] = useState<Tone>({ base: 0, turn: 0, own: false });
  const map = useRef<HTMLDivElement>(null);
  const block = useRef<HTMLDivElement>(null);
  const pages = useRef<HTMLDivElement>(null);
  const rest = useRef(0);

  // The movement starts when the map comes on screen, and rests while it is away.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry!.isIntersecting), { threshold: 0.2 });
    observer.observe(map.current!);
    return () => observer.disconnect();
  }, []);

  const show = useCallback((next: Place) => {
    setPick(next);
    setActive(null);
  }, []);

  /** The country the visitor asks for takes a random colour, never the one before. */
  const press = (next: Place) => {
    setTone(({ base }) => ({ base: otherColour(base), turn: 0, own: true }));
    show(next);
  };

  // From country to country, in a random order, while the map is on screen.
  useEffect(() => {
    if (!seen || !touring || !places || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let list: Place[] = [];
    const timer = window.setInterval(() => {
      // Tunisia has its own point and name.
      if (!list.length) list = places.shuffled().filter((next) => next.code !== "TN");
      setTone(nextTone);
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
    // The first colour is the green of the regions.
    setTone({ base: 0, turn: 0, own: true });
  };
  const dots = useMemo(() => (pick && places ? places.dots(pick) : null), [pick, places]);
  const picked = pick && { name: countryName(pick.code, locale), page: regions.flatMap((r) => r.countries).find((c) => c.code === pick.code) };
  // Every country of the map by its name, for the field.
  const countries = useMemo(() => (places ? places.shuffled() : [])
    .map((at) => ({ code: at.code, at, name: countryName(at.code, locale), words: `${countryName(at.code, "en")} ${at.code} ${SHORT[at.code] ?? ""}` }))
    .sort((a, b) => a.name.localeCompare(b.name, locale)), [places, locale]);
  const stop = () => {
    window.clearTimeout(rest.current);
    setTouring(false);
  };
  const resume = (after = REST) => {
    window.clearTimeout(rest.current);
    rest.current = window.setTimeout(() => {
      // Not while the visitor types, uses the keyboard, or is about to press one of the pages below.
      const used = block.current?.matches(":has(:focus-visible)") || (matchMedia("(hover: hover)").matches && pages.current?.matches(":hover"));
      if (!used) setTouring(true);
    }, after);
  };
  useEffect(() => () => window.clearTimeout(rest.current), []);
  return (
    <div ref={block} className={`world-block world-c${tone.base}${tone.turn ? " is-turned" : ""}`} style={{ "--turn": tone.turn } as CSSProperties}
      onPointerDown={stop} onPointerUp={() => resume()} onPointerCancel={() => resume()} onFocus={stop} onBlur={() => resume()}>
      <div className="world-stage">
        <div className="world-find">
          <CountryPicker id="world-country" countries={countries} value={touring ? "" : pick?.code ?? ""} labels={{ search: find.search, none: places ? find.none : "…" }}
            onPick={(code) => {
              press(countries.find((c) => c.code === code)!.at);
              // On a phone the keyboard goes, and the map is there to see.
              if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
              map.current!.scrollIntoView({ block: "nearest", behavior: "smooth" });
              resume();
            }} />
        </div>
        <div
          ref={map}
          className={`world${seen ? " world-on" : ""}${over ? " is-over" : ""}`}
          dir="ltr"
          onClick={(event) => {
            const found = placeAt(event);
            if (!found) return;
            setOver(null);
            press(found);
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
                {/* A country of a few dots is hard to see: a ring shows where it is. */}
                {dots.country.split("M").length <= SMALL && <circle cx={pick!.at[0]} cy={pick!.at[1]} r={5} />}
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
            {pick?.code !== "TN" && <b dir="auto">{home}</b>}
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
          {pick && <PlaceName key={`${pick.id} ${tone.base} ${tone.turn}`} place={pick} locale={locale} kind="pick" />}
        </div>
        {children}
      </div>
      {/* All regions share one place, as high as the longest list: nothing moves below when the region changes. */}
      <div ref={pages} className="world-countries" onPointerEnter={stop} onPointerLeave={(event) => resume(event.pointerType === "mouse" ? REST : REST_SWIPE)}>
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
