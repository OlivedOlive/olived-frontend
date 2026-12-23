import type { Metadata } from "next";
import { PriceAlertForm } from "@/components/forms/PriceAlertForm";
import { InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { fill } from "@/content/copy";
import { intlLocale } from "@/i18n/config";
import { TRADE_SOURCE, tradePrices } from "@/lib/market-prices";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/price-alert";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** An email when the Tunisian price moves. The emails link back here to start and to stop the alert. */
export default async function PriceAlertPage() {
  const ctx = await getPageContext();
  const { t, copy, locale } = ctx;
  const c = copy.priceAlert;
  const eyebrow = copy.importDuties.eyebrow;
  const last = (await tradePrices())?.origins.find((s) => s.code === "TN")?.points.at(-1);
  const tag = intlLocale[locale];
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#alert", label: c.formTitle }} app>
      <InfoSection id="alert" n={1} eyebrow={eyebrow} title={c.formTitle}>
        <div className="alert-grid">
          {last && (
            <p className="alert-now">
              <span>{fill(c.now, { month: new Intl.DateTimeFormat(tag, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(last.week)) })}</span>
              <b dir="ltr">{new Intl.NumberFormat(tag, { style: "currency", currency: "EUR" }).format(last.price)}</b>
              <span>{c.perKg}</span>
            </p>
          )}
          <PriceAlertForm l={c} t={t.form} locale={locale} />
        </div>
      </InfoSection>
      <InfoSection id="how" n={2} eyebrow={eyebrow} title={c.howTitle} tinted>
        <Tips items={c.how} />
        <div className="fact-sources"><Sources items={[{ name: "Eurostat · Comext (CN 1509 20 00)", url: TRADE_SOURCE }]} /></div>
      </InfoSection>
      <NextPages ctx={ctx} n={3} pages={["/market-prices", "/market-report", "/solutions/compare-offers"]} />
    </ToolPage>
  );
}
