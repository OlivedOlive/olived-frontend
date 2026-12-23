import type { Metadata } from "next";
import { FactCards, InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { fill } from "@/content/copy";
import { NEWS_CHECKED_ON, QUOTA_NEWS } from "@/content/market-news";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/global-export/eu-quota-news";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** What is decided and what is only asked for about the EU quota, then the news by date, each with its source. */
export default async function QuotaNewsPage() {
  const ctx = await getPageContext();
  const { copy, locale } = ctx;
  const c = copy.quotaNews;
  const eyebrow = copy.importDuties.eyebrow;
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#now", label: c.statusTitle }}>
      <InfoSection id="now" n={1} eyebrow={eyebrow} title={c.statusTitle} lead={fill(c.checked, { date: date.format(new Date(NEWS_CHECKED_ON)) })}>
        <FactCards items={c.status} />
      </InfoSection>
      <InfoSection id="news" n={2} eyebrow={eyebrow} title={c.newsTitle} tinted>
        <ol className="news-list">
          {QUOTA_NEWS.map((x, i) => (
            <li key={x.date}>
              <time dateTime={x.date}>{date.format(new Date(x.date))}</time>
              <div>
                <p>{c.news[i]}</p>
                <Sources items={[x.source]} />
              </div>
            </li>
          ))}
        </ol>
      </InfoSection>
      <InfoSection id="next-steps" n={3} eyebrow={eyebrow} title={c.nextTitle}>
        <Tips items={c.next} />
      </InfoSection>
      <NextPages ctx={ctx} n={4} pages={["/global-export/duty-free-quotas", "/global-export/import-duties", "/market-report"]} />
    </ToolPage>
  );
}
