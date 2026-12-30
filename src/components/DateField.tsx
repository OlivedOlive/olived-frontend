"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import "./date-field.css";
import { DATE_WORDS } from "./date-words";

type Kind = "month" | "date";
const two = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${String(d.getUTCFullYear()).padStart(4, "0")}-${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())}`;
const dateOf = (day: string) => new Date(`${day}T00:00:00Z`);
/** The visitor's own day. */
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};
const addDays = (day: string, n: number) => iso(new Date(dateOf(day).getTime() + n * 86_400_000));
/** The same day some months later, or the last day of a shorter month. */
const addMonths = (day: string, n: number) => {
  const d = dateOf(day);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0));
  return iso(new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), Math.min(d.getUTCDate(), last.getUTCDate()))));
};
const isValue = (value: string, kind: Kind) => (kind === "month" ? /^\d{4}-(0[1-9]|1[0-2])$/ : /^\d{4}-\d{2}-\d{2}$/).test(value) && !Number.isNaN(dateOf(value.length === 7 ? `${value}-01` : value).getTime());
/** Weeks start on Sunday in these languages, elsewhere on Monday. */
const SUNDAY = new Set(["ja", "ko", "zh-Hant"]);

/**
 * A month ("2027-03") or a day ("2027-03-15"), chosen in a calendar of our own, in the language of the page. It takes and
 * gives the same texts as the browser's own date field. The visible field shows the date in words; `name` puts the value
 * in the form. Arrows, Page Up and Down, Enter and Escape work in the calendar.
 */
export function DateField({ kind, id, name, value, onChange, locale, min, max, clearable = true, disabled, className }: {
  kind: Kind;
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  locale: string;
  /** The first choice possible; "today" is the visitor's own day or month. */
  min?: string;
  max?: string;
  /** Off where the page writes a date itself when there is none. */
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const uid = useId();
  const input = useRef<HTMLInputElement>(null);
  const pop = useRef<HTMLSpanElement>(null);
  /** The calendar was open when the press began: the press closes it. */
  const wasOpen = useRef(false);
  const byKey = useRef(false);
  /** Which side of the field the calendar opened on, and how far it moved to be whole on the screen. */
  const spot = useRef({ up: false, shift: 0 });
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState("2000-01-01");
  const [months, setMonths] = useState(false);
  const w = DATE_WORDS[locale] ?? DATE_WORDS.en!;
  const tag = locale === "ar" ? "ar-u-ca-gregory-nu-latn" : locale;
  const say = (options: Intl.DateTimeFormatOptions, day: string) => new Intl.DateTimeFormat(tag, { ...options, timeZone: "UTC" }).format(dateOf(day));

  const cut = (day: string) => (kind === "month" ? day.slice(0, 7) : day);
  const now = open ? today() : "";
  const first = min === "today" ? now : min;
  /** Outside the choices possible, for a whole month or for one day. */
  const out = (day: string, length: 7 | 10) => Boolean((first && day.slice(0, length) < first.slice(0, length)) || (max && day.slice(0, length) > max.slice(0, length)));
  const chosen = isValue(value, kind) ? value : "";
  const shown = chosen && say(kind === "month" ? { month: "long", year: "numeric" } : { day: "numeric", month: "long", year: "numeric" }, kind === "month" ? `${chosen}-01` : chosen);

  /**
   * Under the field, or above it when there is more room there; opened whole on the screen, over the field when neither
   * side has the room. While the page scrolls it stays where it is beside the field.
   */
  const place = (opening: boolean) => {
    const field = input.current?.getBoundingClientRect();
    const box = pop.current;
    if (!field || !box) return;
    const wide = document.documentElement.clientWidth;
    const width = Math.min(330, wide - 24);
    if (opening) {
      // The height of the calendar with its longest month.
      const tall = kind === "month" ? 350 : 425;
      const under = window.innerHeight - field.bottom;
      const up = under < tall + 20 && field.top > under;
      const top = up ? field.top - 8 - tall : field.bottom + 8;
      spot.current = { up, shift: Math.max(12, Math.min(top, window.innerHeight - 12 - tall)) - top };
    }
    const { up, shift } = spot.current;
    const left = getComputedStyle(box).direction === "rtl" ? field.right - width : field.left;
    box.toggleAttribute("data-up", up);
    box.style.left = `${Math.max(12, Math.min(left, wide - width - 12)) + window.scrollX}px`;
    box.style.top = `${(up ? field.top - 8 : field.bottom + 8) + shift + window.scrollY}px`;
  };
  const focusCell = () => pop.current?.querySelector<HTMLElement>('.date-cell[tabindex="0"]')?.focus({ preventScroll: true });
  const show = () => {
    if (disabled || pop.current?.matches(":popover-open")) return;
    const from = min === "today" ? today() : min;
    // Without a choice, the calendar opens a little ahead: at the end of a year or a month, few choices are left on that page.
    let start = chosen || (min !== "today" ? today() : kind === "month" ? addMonths(today(), 1) : addDays(today(), 7));
    if (!chosen && from && start < from) start = from;
    if (!chosen && max && start > max) start = max;
    flushSync(() => {
      setAt(start.length === 7 ? `${start}-01` : start);
      setMonths(kind === "month");
      setOpen(true);
    });
    place(true);
    pop.current?.showPopover();
    focusCell();
  };
  const give = (next: string) => {
    onChange(next);
    pop.current?.hidePopover();
    input.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (byKey.current) focusCell();
    byKey.current = false;
  }, [at]);
  const follow = useEffectEvent(() => place(false));
  const again = useEffectEvent(() => place(true));
  // Some parts of the Studio scroll by themselves: the calendar stays with its field.
  useEffect(() => {
    if (!open) return;
    const onScroll = () => follow();
    const onResize = () => again();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (!(e.target instanceof HTMLElement) || !e.target.classList.contains("date-cell")) return;
    const side = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
    const steps: Record<string, number> = { ArrowRight: side, ArrowLeft: -side, ArrowDown: months ? 3 : 7, ArrowUp: months ? -3 : -7 };
    const page = e.key === "PageDown" ? 1 : e.key === "PageUp" ? -1 : 0;
    const step = steps[e.key];
    if (!step && !page) return;
    e.preventDefault();
    byKey.current = true;
    setAt(page ? addMonths(at, months ? page * 12 : page) : months ? addMonths(at, step!) : addDays(at, step!));
  };

  const year = at.slice(0, 4);
  const move = (n: number) => setAt(addMonths(at, months ? n * 12 : n));
  /** Nothing to choose on that side. */
  const stops = (n: number) => {
    const next = addMonths(at, months ? n * 12 : n);
    const length = months ? 4 : 7;
    return Boolean(n < 0 ? first && next.slice(0, length) < first.slice(0, length) : max && next.slice(0, length) > max.slice(0, length));
  };
  const step = (n: number, label: string) => (
    <button type="button" className={n > 0 ? "date-step is-next" : "date-step"} aria-label={label} aria-disabled={stops(n) || undefined} onClick={() => !stops(n) && move(n)} />
  );
  const cell = (day: string, length: 7 | 10, text: string, name: string) => {
    const off = out(day, length);
    return (
      <button
        key={day}
        type="button"
        className={day.slice(0, length) === now.slice(0, length) ? "date-cell is-now" : "date-cell"}
        data-date={day.slice(0, length)}
        tabIndex={day.slice(0, length) === at.slice(0, length) ? 0 : -1}
        aria-label={name}
        aria-pressed={chosen.slice(0, length) === day.slice(0, length)}
        aria-disabled={off || undefined}
        onClick={() => {
          if (off) return;
          if (length === 7 && kind === "date") {
            byKey.current = true;
            setAt(day);
            setMonths(false);
          } else give(cut(day));
        }}
      >
        {text}
      </button>
    );
  };
  const monthStart = `${at.slice(0, 7)}-01`;
  const offset = (dateOf(monthStart).getUTCDay() + (SUNDAY.has(locale) ? 0 : 6)) % 7;
  const count = dateOf(addDays(addMonths(monthStart, 1), -1)).getUTCDate();
  // 5 January 2020 was a Sunday.
  const weekdays = Array.from({ length: 7 }, (_, i) => `2020-01-${two(5 + i + (SUNDAY.has(locale) ? 0 : 1))}`);
  const nowWord = open ? new Intl.RelativeTimeFormat(tag, { numeric: "auto" }).format(0, kind === "month" ? "month" : "day") : "";

  // Spans, as the field also stands inside labels and lines of text.
  return (
    <span className="date-field">
      <input
        ref={input}
        id={id}
        type="text"
        readOnly
        role="combobox"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${uid}-pop`}
        className={className ? `date-input ${className}` : "date-input"}
        disabled={disabled}
        value={shown}
        placeholder={kind === "month" ? w.month : w.day}
        onPointerDown={() => {
          wasOpen.current = open;
        }}
        onClick={() => {
          if (!wasOpen.current) show();
          wasOpen.current = false;
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
            e.preventDefault();
            show();
          } else if ((e.key === "Backspace" || e.key === "Delete") && clearable) onChange("");
        }}
      />
      {name && <input type="hidden" name={name} value={chosen} />}
      <span
        ref={pop}
        id={`${uid}-pop`}
        popover="auto"
        role="dialog"
        aria-label={kind === "month" ? w.month : w.day}
        className="date-pop"
        onToggle={(e) => setOpen(e.newState === "open")}
        onKeyDown={onKeyDown}
        // Inside a label, a press between two days must not press the field.
        onClick={(e) => e.preventDefault()}
      >
        {open && (
          <>
            <span className="date-head">
              {step(-1, w.previous)}
              {months ? (
                <span className="date-title" aria-live="polite">{say({ year: "numeric" }, at)}</span>
              ) : (
                <button type="button" className="date-title" aria-live="polite" onClick={() => setMonths(true)}>{say({ month: "long", year: "numeric" }, at)}</button>
              )}
              {step(1, w.next)}
            </span>
            {months ? (
              <span className="date-grid" data-year={year}>
                {Array.from({ length: 12 }, (_, i) => `${year}-${two(i + 1)}-01`).map((day) => cell(day, 7, say({ month: "short" }, day), say({ month: "long", year: "numeric" }, day)))}
              </span>
            ) : (
              <span className="date-grid is-days">
                {weekdays.map((day) => <small key={day} aria-hidden="true">{say({ weekday: "short" }, day)}</small>)}
                {offset > 0 && <span style={{ gridColumn: `span ${offset}` }} />}
                {Array.from({ length: count }, (_, i) => `${at.slice(0, 7)}-${two(i + 1)}`).map((day, i) => cell(day, 10, String(i + 1), say({ dateStyle: "full" }, day)))}
              </span>
            )}
            <span className="date-foot">
              {!out(now, kind === "month" ? 7 : 10) && <button type="button" onClick={() => give(cut(now))}>{nowWord.charAt(0).toLocaleUpperCase(tag) + nowWord.slice(1)}</button>}
              {clearable && chosen && <button type="button" className="is-clear" onClick={() => give("")}>{w.clear}</button>}
            </span>
          </>
        )}
      </span>
    </span>
  );
}
