import Link from "next/link";
import type { ReactNode } from "react";
import type { PageContext } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { trail } from "@/lib/routes";
import type { Action } from "./blocks";
import { InfoToc } from "./InfoToc";
import { PageLd } from "./SubPage";
import { Button, UxPage } from "./ui";

/**
 * The frame of the information pages (buyer tools, facts, comparisons, questions): calmer than
 * the photo pages. A short header with no photo, an "On this page" list beside the content,
 * the sections one under the other, and a small closing box.
 */
export function InfoPage({ path, ctx, eyebrow, title, lead, actions, end, structuredData = [], children }: {
  path: string;
  ctx: PageContext;
  eyebrow: string;
  title: string;
  lead: string;
  actions: { primary: Action; secondary?: Action };
  end: { title: string; text: string; primary: Action; secondary?: Action };
  structuredData?: object[];
  children: ReactNode;
}) {
  const { copy, names, href } = ctx;
  const crumbs = trail(path);
  return (
    <UxPage className="info">
      <PageLd path={path} ctx={ctx} title={title} lead={lead} structuredData={structuredData} />

      <header className="info-head">
        <div className="info-wrap">
          <nav className="ux-crumbs" aria-label={copy.ui.breadcrumb}>
            <ol>
              {crumbs.map((r, i) => {
                const name = r.path === "/" ? copy.ui.home : routeName(r, names).name;
                return (
                  <li key={r.path}>
                    {i < crumbs.length - 1 ? <Link href={href(r.path)}>{name}</Link> : <span aria-current="page">{name}</span>}
                  </li>
                );
              })}
            </ol>
          </nav>
          <div className="info-head-grid">
            <div>
              <p className="info-kicker">{eyebrow}</p>
              <h1>{title}</h1>
            </div>
            <div>
              <p className="info-lead">{lead}</p>
              <div className="ux-actions">
                <Button href={actions.primary.href} label={actions.primary.label} />
                {actions.secondary && <Button href={actions.secondary.href} label={actions.secondary.label} variant="ghost" />}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="info-wrap info-body">
        <aside className="info-side">
          <InfoToc label={copy.ui.onThisPage} root="info-main" />
        </aside>
        <div id="info-main" className="info-main">
          {children}
        </div>
      </div>

      <div className="info-wrap">
        <section className="info-end" aria-labelledby="info-end-title">
          <div>
            <h2 id="info-end-title">{end.title}</h2>
            <p>{end.text}</p>
          </div>
          <div className="ux-actions">
            <Button href={end.primary.href} label={end.primary.label} />
            {end.secondary && <Button href={end.secondary.href} label={end.secondary.label} variant="ghost" />}
          </div>
        </section>
      </div>
    </UxPage>
  );
}
