import { useSyncExternalStore } from "react";

/**
 * What the buyer has typed in the quote form, shared by every quote form of the site and kept in
 * memory only: it is never stored and goes with the tab. So a change of language keeps the form as
 * it was filled in. The answers about the project belong to what the address says about it (grade,
 * product, subject…); for another project, only the buyer's own details come back.
 */
export type FormValues = Record<string, string | string[] | undefined>;
type Draft = { project: string; values: FormValues; file: File | null };

const CONTACT_FIELDS = ["fullName", "company", "email", "country", "phone"];
const PROJECT_PARAMS = ["grade", "format", "product", "size", "destination", "artwork", "topic"];
const EMPTY: Draft = { project: "", values: {}, file: null };

let draft = EMPTY;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const change = (next: Draft) => {
  draft = next;
  for (const listener of listeners) listener();
};

const projectOf = (search: string) => {
  const params = new URLSearchParams(search);
  return PROJECT_PARAMS.map((p) => params.get(p) ?? "").join("\n");
};

/** The part of the draft that fits the address. */
function fitting(d: Draft, search: string): Draft {
  const project = projectOf(search);
  if (d.project === project) return d;
  return { project, values: Object.fromEntries(CONTACT_FIELDS.map((k) => [k, d.values[k]])), file: null };
}

export function useFormDraft(search: string): Draft {
  return fitting(useSyncExternalStore(subscribe, () => draft, () => EMPTY), search);
}

/** Call from an event: it reads the page's address. */
export function writeDraft(values: FormValues, file?: File | null) {
  const base = fitting(draft, window.location.search);
  change({ ...base, values: { ...base.values, ...values }, file: file === undefined ? base.file : file });
}

/** The same for a page about to be opened: what a buyer tool wrote, ready in the form of that address. */
export function writeDraftFor(search: string, values: FormValues) {
  const base = fitting(draft, search);
  const given = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined));
  // Sent again after the buyer removed it: the card is back.
  change({ ...base, values: { ...base.values, noCard: undefined, ...given } });
}

/** What is written so far for the page shown. Call from an event. */
export const readDraft = () => fitting(draft, window.location.search).values;

export const clearDraft = () => change(EMPTY);
