import Link from "next/link";
import type { ReactNode } from "react";
import { InfoPage } from "@/components/site/InfoPage";
import { Heading, Tag } from "@/components/site/ui";
import { localizeHref } from "@/i18n/config";
import type { PageContext } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";
import { listedPages } from "@/lib/site-pages";
import { site } from "@/lib/site";

/**
 * The frame of the buyer tools and fact pages: the calm information layout (InfoPage), the quote
 * box at the end and the structured data. `app` marks a tool (WebApplication), otherwise the page is an Article.
 */
export function ToolPage({ ctx, path, block, anchor, app = false, structuredData = [], address, children }: {
  ctx: PageContext;
  path: string;
  /** The page's own address when it is not `path`: one of a series under it, such as a monthly report. */
  address?: string;
  block: { eyebrow: string; title: string; lead: string };
  /** The hero's first button: a section of this page. */
  anchor: { href: string; label: string };
  app?: boolean;
  structuredData?: object[];
  children: ReactNode;
}) {
  const { t, copy, href, locale } = ctx;
  const url = `${site.url}${localizeHref(locale, address ?? path)}`;
  const own = app
    ? {
        "@type": "WebApplication",
        name: block.title,
        description: block.lead,
        url,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        inLanguage: locale,
        publisher: { "@id": `${site.url}/#organization` },
      }
    : {
        "@type": "Article",
        headline: block.title,
        description: block.lead,
        inLanguage: locale,
        url,
        author: { "@id": `${site.url}/#organization` },
        publisher: { "@id": `${site.url}/#organization` },
      };
  return (
    <InfoPage
      path={path}
      ctx={ctx}
      eyebrow={block.eyebrow}
      title={block.title}
      lead={block.lead}
      actions={{ primary: anchor, secondary: { href: href("/contact"), label: t.common.requestQuote } }}
      end={{
        title: copy.business.quote.title,
        text: copy.business.quote.text,
        primary: { href: href("/contact"), label: t.common.requestQuote },
        secondary: { href: href("/guides"), label: copy.guides.allGuides },
      }}
      structuredData={[own, ...structuredData]}
    >
      {children}
    </InfoPage>
  );
}

/** "Where to go next": a short list of pages, each with its name and summary. */
export function NextPages({ ctx, pages, n }: { ctx: PageContext; pages: readonly string[]; n: number; tinted?: boolean }) {
  const { copy } = ctx;
  return (
    <section id="next" className="co-section co-fit" aria-labelledby="next-title">
      <div className="co-head">
        <div>
          <Tag n={n}>{copy.guides.eyebrow}</Tag>
          <Heading id="next-title">{copy.guides.nextTitle}</Heading>
        </div>
      </div>
      <PageLinks ctx={ctx} pages={pages} />
    </section>
  );
}

/** Pages as a plain list: the name, the summary and an arrow. */
export async function PageLinks({ ctx: { href, names }, pages }: { ctx: PageContext; pages: readonly string[] }) {
  const listed = await listedPages();
  return (
    <LinkList
      items={pages.filter(listed).map((p) => {
        const r = routeName(routeAt(p)!, names);
        return { title: r.name, text: r.description, href: href(p) };
      })}
    />
  );
}

/** Links as a plain list, one per line. */
export function LinkList({ items }: { items: readonly { title: string; text: string; href: string }[] }) {
  return (
    <ul className="info-links">
      {items.map((x) => (
        <li key={x.title}>
          <Link href={x.href}>
            <strong>{x.title}</strong>
            <span>{x.text}</span>
            <i aria-hidden="true">→</i>
          </Link>
        </li>
      ))}
    </ul>
  );
}
