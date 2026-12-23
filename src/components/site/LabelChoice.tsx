"use client";

import { useId, useState } from "react";
import type { SiteCopy } from "@/content/copy";
import { Choices } from "./ContainerPlanner";

type Answer = "a" | "b";
export type LabelResult = keyof SiteCopy["labelChoice"]["results"];

/** Each "b" answer points to private label: three or more of the five choose it, two mean to start with white label and move on. */
export const labelResult = (answers: Answer[]): LabelResult => {
  const own = answers.filter((a) => a === "b").length;
  return own >= 3 ? "private" : own === 2 ? "both" : "white";
};

/** White label or private label: five questions with two answers each, one result with the pages to read next. */
export function LabelChoice({ l, reset, see, links, quoteHref }: {
  l: SiteCopy["labelChoice"];
  reset: string;
  see: string;
  links: Record<LabelResult, { href: string; name: string }[]>;
  quoteHref: string;
}) {
  const id = useId();
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const given = Object.values(answers);
  const result = given.length === l.questions.length ? labelResult(given) : null;
  return (
    <div className="calc tool-finder">
      <section className="calc-card" aria-label={l.questionsTitle}>
        {l.questions.map((q, i) => (
          <Choices<Answer | "">
            key={q.q}
            name={`${id}-${i}`}
            legend={`${i + 1} · ${q.q}`}
            options={[{ value: "a", label: q.a }, { value: "b", label: q.b }]}
            value={answers[i] ?? ""}
            onChange={(v) => v && setAnswers((x) => ({ ...x, [i]: v }))}
          />
        ))}
      </section>
      <section className="calc-card tool-result" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.resultTitle}</h3>
        {!result ? <p className="calc-hint">{l.empty}</p> : (
          <div className="tool-suggest tool-suggest-text">
            <div>
              <strong>{l.results[result].title}</strong>
              <p>{l.results[result].text}</p>
              <p className="tool-see">{see}</p>
              <ul>
                {links[result].map((x) => <li key={x.href}><a href={x.href}>{x.name} <i aria-hidden="true">→</i></a></li>)}
              </ul>
            </div>
          </div>
        )}
      </section>
      <div className="calc-foot">
        <p>{l.note}</p>
        <div className="ux-actions">
          <button type="button" className="ux-button ux-button-secondary" onClick={() => setAnswers({})}><span>{reset}</span></button>
          <a className="ux-button ux-button-primary" href={quoteHref}><span>{l.quote}</span><i aria-hidden="true">→</i></a>
        </div>
      </div>
    </div>
  );
}
