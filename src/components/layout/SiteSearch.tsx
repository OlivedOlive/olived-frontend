"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { openDeveloperCard } from "@/lib/developer-card";
import type { SearchGroup, SearchItem, SearchLabels } from "@/lib/search";

const GROUP_ORDER: SearchGroup[] = ["actions", "pages", "sections", "downloads", "questions"];
const MAX_RESULTS = 24;

/** Lower case, without accents or marks, so "Qualité" is found by "qualite". */
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

type Hit = SearchItem & { score: number };

function search(items: SearchItem[], query: string): Hit[] {
  const tokens = norm(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const hits: Hit[] = [];
  for (const item of items) {
    const title = norm(item.title);
    const rest = norm(`${item.text} ${item.where ?? ""} ${item.keywords ?? ""}`);
    let score = 0;
    let all = true;
    for (const tok of tokens) {
      const i = title.indexOf(tok);
      if (i === 0) score += 12;
      else if (i > 0) score += /[\s·'’-]/.test(title[i - 1]!) ? 8 : 5;
      else if (rest.includes(tok)) score += 1;
      else {
        all = false;
        break;
      }
    }
    if (!all) continue;
    if (item.group === "pages") score += 2;
    if (title === norm(query.trim())) score += 20;
    hits.push({ ...item, score });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, MAX_RESULTS);
}

/** The title with the words of the query marked. */
function Highlight({ text, query }: { text: string; query: string }) {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return <>{text}</>;
  const lower = text.toLowerCase();
  const marks = new Array<boolean>(text.length).fill(false);
  for (const tok of tokens) {
    for (let i = lower.indexOf(tok); i !== -1; i = lower.indexOf(tok, i + tok.length)) marks.fill(true, i, i + tok.length);
  }
  const out: React.ReactNode[] = [];
  let start = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || marks[i] !== marks[start]) {
      const part = text.slice(start, i);
      out.push(marks[start] ? <mark key={start}>{part}</mark> : part);
      start = i;
    }
  }
  return <>{out}</>;
}

/** A small line icon for each kind of result. */
function Icon({ group }: { group: SearchGroup }) {
  const paths: Record<SearchGroup, string> = {
    pages: "M7 3h7l4 4v14H7zM14 3v4h4",
    sections: "M5 9h14M5 15h14M10 4L8 20M16 4l-2 16",
    downloads: "M7 3h7l4 4v14H7zM14 3v4h4M10 14h5",
    questions: "M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5",
    actions: "M5 12h13M13 6l6 6-6 6",
  };
  return (
    <svg viewBox="0 0 24 24">
      <path d={paths[group]} />
    </svg>
  );
}

export function SiteSearch({ items, labels, suggested }: { items: SearchItem[]; labels: SearchLabels; suggested: string[] }) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const results = useMemo(() => {
    if (query.trim()) return search(items, query);
    // Suggestions keep their order; an action wins over a page or chapter with the same link.
    const rank = (i: SearchItem) => (i.group === "actions" ? 0 : i.group === "pages" ? 1 : 2);
    return suggested
      .map((h) => items.filter((i) => i.href === h).sort((a, b) => rank(a) - rank(b))[0])
      .filter((i): i is SearchItem => !!i)
      .map((i) => ({ ...i, score: 0 }));
  }, [items, query, suggested]);

  // Results in group order (suggestions as one list); the keyboard moves through the flat list.
  const grouped = useMemo(() => {
    const groups = query.trim()
      ? GROUP_ORDER.map((g) => ({ g, label: labels.groups[g], hits: results.filter((r) => r.group === g) })).filter((x) => x.hits.length)
          // The group with the best match comes first.
          .sort((a, b) => b.hits[0]!.score - a.hits[0]!.score)
      : [{ g: "suggested", label: labels.suggested, hits: results }];
    return { groups, flat: groups.flatMap((x) => x.hits) };
  }, [results, query, labels]);

  const show = () => {
    setQuery("");
    setActive(0);
    setOpenOn(pathname);
  };
  const hide = (restoreFocus = true) => {
    setOpenOn(null);
    if (restoreFocus) buttonRef.current?.focus();
  };

  // Ctrl/⌘ K or "/" opens the search from anywhere on the page.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setQuery("");
        setActive(0);
        setOpenOn(pathname);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Keep the active result in view.
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const n = grouped.flat.length;
    if (e.key === "Escape") {
      e.preventDefault();
      hide();
    } else if (e.key === "ArrowDown" && n) {
      e.preventDefault();
      setActive((a) => (a + 1) % n);
    } else if (e.key === "ArrowUp" && n) {
      e.preventDefault();
      setActive((a) => (a - 1 + n) % n);
    } else if (e.key === "Enter" && n) {
      e.preventDefault();
      listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.click();
    } else if (e.key === "Tab") {
      e.preventDefault();
    }
  };

  let index = -1;
  const dialog = (
    <div className="site-search" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && hide()}>
      <div className="site-search-panel" role="dialog" aria-modal="true" aria-label={labels.button} onKeyDown={onKeyDown}>
        <div className="site-search-field">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder={labels.placeholder}
            aria-label={labels.placeholder}
            role="combobox"
            aria-expanded="true"
            aria-controls="site-search-results"
            aria-activedescendant={grouped.flat.length ? `site-search-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className="site-search-esc" onClick={() => hide()}>
            Esc
          </button>
        </div>

        <div className="site-search-results" id="site-search-results" role="listbox" ref={listRef}>
          {grouped.flat.length === 0 ? (
            <div className="site-search-empty">
              <p>{labels.empty.replace("{query}", query.trim())}</p>
              <a href={items.find((i) => i.group === "actions" && i.href.includes("#quote"))?.href} onClick={() => hide(false)}>
                {labels.askTeam} <span aria-hidden="true">→</span>
              </a>
            </div>
          ) : (
            grouped.groups.map(({ g, label, hits }) => (
              <div key={g} className="site-search-group" role="group" aria-label={label}>
                <p className="site-search-group-label">{label}</p>
                {hits.map((hit) => {
                  index += 1;
                  const i = index;
                  const props = {
                    id: `site-search-${i}`,
                    "data-index": i,
                    role: "option",
                    "aria-selected": i === active,
                    className: i === active ? "site-search-hit is-active" : "site-search-hit",
                    onMouseMove: () => setActive(i),
                    onClick: () => hide(false),
                  };
                  const body = (
                    <>
                      <span className={`site-search-icon is-${hit.group}`} aria-hidden="true">
                        {hit.file ? "PDF" : <Icon group={hit.group} />}
                      </span>
                      <span className="site-search-hit-body">
                        <span className="site-search-hit-title">
                          <Highlight text={hit.title} query={query} />
                        </span>
                        <span className="site-search-hit-text">{hit.where ? `${hit.where} · ${hit.text}` : hit.text}</span>
                      </span>
                      <span className="site-search-enter" aria-hidden="true">
                        {hit.file ? "↓" : "↵"}
                      </span>
                    </>
                  );
                  if (hit.card) {
                    // The search button takes the focus back first: it returns there when the card closes.
                    const openCard = () => {
                      hide();
                      openDeveloperCard();
                    };
                    return (
                      <button key={hit.href} type="button" {...props} onClick={openCard}>
                        {body}
                      </button>
                    );
                  }
                  return hit.file ? (
                    <a key={hit.href + i} href={hit.href} download {...props}>
                      {body}
                    </a>
                  ) : (
                    <Link key={hit.href + i} href={hit.href} {...props}>
                      {body}
                    </Link>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="site-search-foot" aria-hidden="true">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> {labels.hintMove}
          </span>
          <span>
            <kbd>↵</kbd> {labels.hintOpen}
          </span>
          <span>
            <kbd>Esc</kbd> {labels.hintClose}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button ref={buttonRef} type="button" className="search-toggle" onClick={show} aria-label={labels.button} aria-haspopup="dialog" aria-expanded={open}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <span className="search-toggle-label">{labels.button}</span>
      </button>
      {open && createPortal(dialog, document.body)}
    </>
  );
}
