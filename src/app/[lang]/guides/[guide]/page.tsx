import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Cards, Steps, Table } from "@/components/site/blocks";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { InfoPage } from "@/components/site/InfoPage";
import { SubPage } from "@/components/site/SubPage";
import { NextPages } from "@/components/site/ToolPage";
import { Button, Heading, Tag } from "@/components/site/ui";
import { coverOf } from "@/content/covers";
import { EVOO_LIMITS } from "@/content/catalog";
import { HS_CODES, HS_SOURCE, INCOTERMS, INCOTERMS_SOURCE } from "@/content/ioc-limits";
import { documentsIn, libraryHref } from "@/content/evidence";
import { guideBySlug, guides } from "@/content/guides";
import { localizeHref } from "@/i18n/config";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";
import { site } from "@/lib/site";

const OFFERS = ["/bulk-olive-oil", "/packaged-products", "/private-label"] as const;

export function generateStaticParams() {
  return guides.map((g) => ({ guide: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/guides/[guide]">): Promise<Metadata> {
  const { guide } = await params;
  return guideBySlug(guide) ? sectionPageMetadata(`/guides/${guide}`) : {};
}

/** Every valid page is prerendered; an unknown guide answers the not-found page. */
export const instant = false;

/**
 * One buyer guide: three short answers, then the catalogue data that backs them (formats, limits,
 * documents or steps), then the pages to go on to. Every figure comes from the catalogue or the
 * existing copy, so a guide cannot disagree with the rest of the site.
 */
export default async function GuidePage({ params }: PageProps<"/[lang]/guides/[guide]">) {
  const { guide: slug } = await params;
  const guide = guideBySlug(slug);
  if (!guide) notFound();

  const ctx = await getPageContext();
  const { t, copy, href, names, locale } = ctx;
  const g = copy.guides;
  const item = g.items[guide.key];
  const path = `/guides/${guide.slug}`;
  const card = (p: string) => {
    const r = routeName(routeAt(p)!, names);
    return { title: r.name, text: r.description, href: href(p) };
  };
  const f = t.bulk.formats;
  const docs = copy.qualityDocuments;
  const lab = copy.qualityLaboratory;

  const data = {
    offers: { title: copy.routes.solutions.name, body: <Cards items={OFFERS.map(card)} /> },
    formats: {
      title: f.title,
      body: (
        <Table
          caption={f.title}
          head={[copy.leads.country.formatsTitle, f.labels.capacity, f.labels.best]}
          rows={f.items.map((x) => [x.name, x.capacity, x.best])}
        />
      ),
    },
    limits: {
      title: lab.tableTitle,
      body: (
        <Table
          caption={lab.tableTitle}
          head={[lab.columns.parameter, lab.columns.limit, lab.columns.meaning]}
          rows={EVOO_LIMITS.map((l) => [
            lab.limits[l.key].name,
            <span key="v" className="s-num" dir="ltr">{l.limit}{l.unit && ` ${l.unit}`}</span>,
            lab.limits[l.key].meaning,
          ])}
          note={lab.tableNote}
        />
      ),
    },
    documents: {
      title: docs.categories.export.name,
      body: (
        <>
          <Cards items={[...documentsIn("technical"), ...documentsIn("export")].map((d) => ({ title: docs.items[d.key].name, text: docs.items[d.key].text, href: href(libraryHref(d.category)) }))} />
          <div className="ux-actions">
            <Button href={`${href("/global-export")}#countries`} label={copy.leads.country.listTitle} variant="ghost" />
          </div>
        </>
      ),
    },
    steps: { title: t.privateLabel.steps.title, body: <Steps items={t.privateLabel.steps.items} /> },
    hs: {
      title: g.items.hsCodes.table.title,
      body: (
        <>
          <figure className="hs-anatomy">
            <figcaption>{g.items.hsCodes.anatomy.title}</figcaption>
            <ol>
              {["15", "15.09", "1509.20", "1509.20 ••"].map((code, i) => (
                <li key={code}>
                  <span className="hs-code" dir="ltr">{code}</span>
                  <span className="hs-part">{g.items.hsCodes.anatomy.parts[i]}</span>
                </li>
              ))}
            </ol>
          </figure>
          <Table
            caption={g.items.hsCodes.table.title}
            head={[g.items.hsCodes.table.code, g.items.hsCodes.table.description]}
            rows={HS_CODES.map((code, i) => [<strong key="c" className="s-num" dir="ltr">{code}</strong>, g.items.hsCodes.table.rows[i]!])}
          />
          <div className="ux-actions">
            <Button href={HS_SOURCE} label={copy.ui.officialSource} variant="ghost" external />
          </div>
        </>
      ),
    },
    incoterms: {
      title: g.items.incoterms.table.title,
      body: (
        <>
          <figure className="inc-matrix">
            <figcaption>{g.items.incoterms.matrix.title}</figcaption>
            <div className="inc-scroll" tabIndex={0} role="region" aria-label={g.items.incoterms.matrix.title}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">{g.items.incoterms.table.rule}</th>
                    {g.items.incoterms.matrix.columns.map((c) => (
                      <th scope="col" key={c}>{c}</th>
                    ))}
                    <th scope="col">{g.items.incoterms.matrix.risk}</th>
                  </tr>
                </thead>
                <tbody>
                  {INCOTERMS.map((r) => (
                    <tr key={r.code}>
                      <th scope="row" dir="ltr">{r.code}</th>
                      {r.seller.map((bySeller, i) => (
                        <td key={i}>
                          <span className="inc-dot" data-seller={bySeller} aria-hidden="true" />
                          <span className="sr-only">{bySeller ? g.items.incoterms.matrix.seller : g.items.incoterms.matrix.buyer}</span>
                        </td>
                      ))}
                      <td className="inc-risk">{g.items.incoterms.matrix.riskPoints[r.risk]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="inc-legend">
              <span><span className="inc-dot" data-seller="true" aria-hidden="true" /> {g.items.incoterms.matrix.seller}</span>
              <span><span className="inc-dot" data-seller="false" aria-hidden="true" /> {g.items.incoterms.matrix.buyer}</span>
            </p>
          </figure>
          <Table
            caption={g.items.incoterms.table.title}
            head={[g.items.incoterms.table.rule, g.items.incoterms.table.meaning]}
            rows={INCOTERMS.map((r, i) => [
              <span key="r" dir="ltr">
                <strong>{r.code}</strong> · {r.name}
              </span>,
              g.items.incoterms.table.rows[i]!,
            ])}
          />
          <div className="ux-actions">
            <Button href={INCOTERMS_SOURCE} label={copy.ui.officialSource} variant="ghost" external />
          </div>
        </>
      ),
    },
    compare: {
      title: "compare" in item ? item.compare.title : "",
      body:
        "compare" in item ? (
          <figure className="cmp">
            <div className="cmp-scroll" tabIndex={0} role="region" aria-label={item.compare.title}>
              <table data-columns={item.compare.head.length}>
                <thead>
                  <tr>
                    {item.compare.head.map((h, i) => (
                      <th scope="col" key={i}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {item.compare.rows.map((row) => (
                    <tr key={row[0]}>
                      <th scope="row">{row[0]}</th>
                      {row.slice(1).map((cell, i) => (
                        <td key={i} data-empty={cell === "—" || undefined}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <figcaption>{item.compare.note}</figcaption>
            {"sources" in guide && guide.sources && (
              <ul className="cmp-sources">
                {guide.sources.map((src) => (
                  <li key={src.url}>
                    <a href={src.url} target="_blank" rel="noopener noreferrer">{src.name} <i aria-hidden="true">↗</i></a>
                  </li>
                ))}
              </ul>
            )}
          </figure>
        ) : null,
    },
  }[guide.data];

  const article = {
    "@type": "Article",
    headline: item.title,
    description: item.lead,
    inLanguage: locale,
    url: `${site.url}${localizeHref(locale, path)}`,
    author: { "@id": `${site.url}/#organization` },
    publisher: { "@id": `${site.url}/#organization` },
  };

  // The comparisons are reference pages: the calm information layout, the table first.
  if (guide.data === "compare") {
    return (
      <InfoPage
        path={path}
        ctx={ctx}
        eyebrow={g.eyebrow}
        title={item.title}
        lead={item.lead}
        actions={{ primary: { href: "#data", label: data.title }, secondary: { href: href("/guides"), label: g.allGuides } }}
        end={{
          title: copy.business.quote.title,
          text: copy.business.quote.text,
          primary: { href: href("/contact"), label: t.common.requestQuote },
          secondary: { href: href("/guides"), label: g.allGuides },
        }}
        structuredData={[article]}
      >
        <section id="answers" className="co-section co-fit" aria-labelledby="answers-title">
          <div className="co-head">
            <div>
              <Tag n={1}>{g.eyebrow}</Tag>
              <Heading id="answers-title">{copy.ui.keyPoints}</Heading>
            </div>
          </div>
          <ol className="info-points">
            {item.sections.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="data" className="co-section co-fit" aria-labelledby="data-title">
          <div className="co-head">
            <div>
              <Tag n={2}>{g.eyebrow}</Tag>
              <Heading id="data-title">{data.title}</Heading>
            </div>
          </div>
          {data.body}
        </section>

        <section id="tips" className="co-section co-fit" aria-labelledby="tips-title">
          <div className="co-head">
            <div>
              <Tag n={3}>{g.eyebrow}</Tag>
              <Heading id="tips-title">{g.tipsTitle}</Heading>
            </div>
          </div>
          <ol className="co-checks co-tips">
            {item.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ol>
        </section>

        <NextPages ctx={ctx} n={4} pages={guide.next} />
      </InfoPage>
    );
  }

  return (
    <SubPage
      path={path}
      ctx={ctx}
      scene
      eyebrow={g.eyebrow}
      title={item.title}
      lead={item.lead}
      actions={{ primary: { href: href("/contact"), label: t.common.requestQuote }, secondary: { href: href("/guides"), label: g.allGuides } }}
      cta={{
        title: copy.business.quote.title,
        text: copy.business.quote.text,
        primary: { href: href("/contact"), label: t.common.requestQuote },
        secondary: { href: href("/guides"), label: g.allGuides },
      }}
      structuredData={[article]}
    >
      <section id="answers" className="co-section co-fit" aria-label={item.title}>
        <div className="co-commit">
          <CompanyPhoto src={guide.photo} sizes="(max-width: 900px) 100vw, 40vw" />
          <ol className="co-answers">
            {item.sections.map((s, i) => (
              <li key={s.title}>
                <span className="co-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h2>{s.title}</h2>
                <p className="co-text">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="data" className="co-section co-fit co-tinted" aria-labelledby="data-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{g.eyebrow}</Tag>
            <Heading id="data-title">{data.title}</Heading>
          </div>
        </div>
        {data.body}
      </section>

      <section id="tips" className="co-section co-fit" aria-labelledby="tips-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{g.eyebrow}</Tag>
            <Heading id="tips-title">{g.tipsTitle}</Heading>
          </div>
        </div>
        <ol className="co-checks co-tips">
          {item.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ol>
      </section>

      <section id="next" className="co-section co-fit co-tinted" aria-labelledby="next-title">
        <div className="co-head">
          <div>
            <Tag n={3}>{g.eyebrow}</Tag>
            <Heading id="next-title">{g.nextTitle}</Heading>
          </div>
        </div>
        <ul className="co-cards co-making co-three">
          {guide.next.map((p) => {
            const r = routeName(routeAt(p)!, names);
            return (
              <li key={p}>
                <CompanyPhoto src={coverOf(p)} sizes="(max-width: 900px) 100vw, 32vw" />
                <h3>
                  <Link href={href(p)}>{r.name} <i aria-hidden="true">→</i></Link>
                </h3>
                <p className="co-text">{r.description}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </SubPage>
  );
}
