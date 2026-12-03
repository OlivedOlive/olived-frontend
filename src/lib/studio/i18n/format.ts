import { Fragment, createElement, type ReactNode } from "react";
import type { StudioLocale } from "./config";

/** A message that changes with a number: the forms each language needs (Arabic uses all six). */
export type Plural = { zero?: string; one?: string; two?: string; few?: string; many?: string; other: string };

/** Marks a message as a plural one in the catalogs. */
export const plural = (forms: Plural): Plural => forms;

type Vars = Record<string, string | number>;

/** The tag for Intl dates and numbers. Arabic keeps Western digits, like the labels and the rest of the Studio. */
export const intlLocale = (locale: StudioLocale) => (locale === "ar" ? "ar-u-nu-latn" : locale);

/** Fills the {name} places of a message. */
export function fmt(message: string, vars: Vars = {}): string {
  return message.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}

/** Picks the form for `n` with the language's own rules, then fills {n} and the other places. */
export function plur(locale: StudioLocale, forms: Plural, n: number, vars: Vars = {}): string {
  // Exactly 0 reads better as its own sentence where a language has one ("لا توجد…").
  const rule = n === 0 && forms.zero ? "zero" : new Intl.PluralRules(intlLocale(locale)).select(n);
  return fmt(forms[rule] ?? forms.other, { n: new Intl.NumberFormat(intlLocale(locale)).format(n), ...vars });
}

/** Like fmt, but a place can hold an element: rich("If {email} has…", { email: <strong>…</strong> }). */
export function rich(message: string, parts: Record<string, ReactNode>): ReactNode {
  const pieces = message.split(/\{(\w+)\}/g);
  return pieces.map((piece, i) => createElement(Fragment, { key: i }, i % 2 ? (parts[piece] ?? `{${piece}}`) : piece));
}

/** "just now", "5 min ago", "yesterday", then the date, in the reader's language. */
export function timeAgo(value: string, locale: StudioLocale, justNow: string, now = Date.now()) {
  const seconds = Math.max(0, (now - new Date(value).getTime()) / 1000);
  const relative = new Intl.RelativeTimeFormat(intlLocale(locale), { numeric: "auto", style: "short" });
  if (seconds < 60) return justNow;
  if (seconds < 3600) return relative.format(-Math.floor(seconds / 60), "minute");
  if (seconds < 86400) return relative.format(-Math.floor(seconds / 3600), "hour");
  if (seconds < 172800) return relative.format(-1, "day");
  return new Date(value).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "short" });
}
