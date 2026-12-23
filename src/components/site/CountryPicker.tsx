"use client";

import { useEffect, useRef, useState } from "react";

export type PickerCountry = { code: string; name: string; /** Other words that find it: the English name, the code, "USA". */ words: string };

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/** One country from a long list: click to see them all, or type to search. Works with the keyboard and with screen readers (combobox). */
export function CountryPicker({ id, countries, value, onPick, labels }: {
  id: string;
  countries: PickerCountry[];
  value: string;
  onPick: (code: string) => void;
  labels: { search: string; none: string };
}) {
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState("");
  const [at, setAt] = useState(0);
  const wanted = plain(word);
  /** 0: the exact short name or code ("uk"); 1: the name begins with it; 2: another of its words does; 3: it is inside the name; 4: no match. */
  const rankOf = (c: PickerCountry) => {
    const name = plain(c.name);
    const words = plain(`${c.name} ${c.words}`).split(/\s+/);
    if (plain(c.words).split(/\s+/).includes(wanted)) return 0;
    if (name.startsWith(wanted)) return 1;
    if (` ${words.join(" ")}`.includes(` ${wanted}`)) return 2;
    return name.includes(wanted) ? 3 : 4;
  };
  const found = wanted
    ? countries
        .map((c) => ({ c, rank: rankOf(c) }))
        .filter((x) => x.rank < 4)
        .sort((a, b) => a.rank - b.rank)
        .map((x) => x.c)
    : countries;
  const active = found[at];

  useEffect(() => {
    if (open) list.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  }, [open, at]);

  const show = () => {
    if (open) return;
    setWord("");
    setAt(Math.max(0, countries.findIndex((c) => c.code === value)));
    setOpen(true);
  };
  const pick = (code: string) => {
    onPick(code);
    setOpen(false);
  };

  return (
    <div className="country-picker" data-open={open}>
      <input
        id={id}
        className="form-control"
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && active ? `${id}-${active.code}` : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder={labels.search}
        value={open ? word : countries.find((c) => c.code === value)?.name ?? ""}
        onFocus={show}
        onClick={show}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setWord(e.target.value);
          setAt(0);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open) show();
            else setAt((i) => Math.min(found.length - 1, Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1))));
          } else if (e.key === "Enter" && open) {
            e.preventDefault();
            if (active) pick(active.code);
          } else if (e.key === "Escape") setOpen(false);
        }}
      />
      {open && (
        <div className="country-list">
          <ul ref={list} id={`${id}-list`} role="listbox" aria-label={labels.search}>
            {found.map((c, i) => (
              // The press must not take the focus from the field, or the list closes before the click.
              <li key={c.code} id={`${id}-${c.code}`} role="option" aria-selected={c.code === value} data-active={i === at} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(c.code)}>
                {c.name}
              </li>
            ))}
          </ul>
          {found.length === 0 && <p role="status">{labels.none}</p>}
        </div>
      )}
    </div>
  );
}
