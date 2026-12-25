import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LabelThumb } from "@/components/studio/LabelThumb";
import { Loading } from "@/components/studio/Loading";
import { StudioGate } from "@/components/studio/StudioGate";
import { OrderCard, OrderForm } from "@/components/studio/work/Orders";
import { apiGet } from "@/lib/studio/api";
import { countryOptionsFor } from "@/lib/studio/countries";
import { EDITOR } from "@/lib/studio/i18n/editor";
import { EditorI18nProvider } from "@/lib/studio/i18n/editor-client";
import { fmt } from "@/lib/studio/i18n/format";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import type { DesignDetail, DesignOrder } from "@/lib/studio/types";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.work.orderTitle };
}

type Props = PageProps<"/studio/designs/[id]/order">;

export default async function OrderPage({ params, searchParams }: Props) {
  const { m } = await getStudioI18n();
  return (
    <Suspense fallback={<Loading label={m.common.loading} lines={4} />}>
      <StudioGate page="/studio/orders" />
      <Order params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Order({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const [{ id }, { again }] = await Promise.all([params, searchParams]);
  const path = `/designs/${encodeURIComponent(id)}`;
  const [{ design }, { orders }, { m, locale }] = await Promise.all([
    apiGet<{ design: DesignDetail }>(path),
    apiGet<{ orders: DesignOrder[] }>(`${path}/orders`),
    getStudioI18n(),
  ]);
  const w = m.work;
  const options = countryOptionsFor(locale);
  const names = Object.fromEntries(options.map((c) => [c.code, c.name]));
  const version = design.versions[0];
  const approved = design.status === "APPROVED";
  const t = design.template;

  return (
    <EditorI18nProvider messages={EDITOR[locale]}>
      <div className="mx-auto grid w-full max-w-6xl gap-6">
        <div className="grid gap-2">
          <Link href={`/studio/designs/${design.id}`} className="studio-back">{w.backToDesign}</Link>
          <h1 className="text-4xl">{w.orderTitle}</h1>
          <p className="text-sm text-mid">{w.orderLead}</p>
        </div>

        <div className="wk-order-layout">
          <section className="card grid content-start gap-4">
            {approved ? (
              <OrderForm key={String(again)} again={orders.find((o) => o.id === again)} designId={design.id} defaultCountry={design.market.code} countries={options} />
            ) : (
              <p className="studio-auth-alert">{w.notApproved}</p>
            )}
          </section>
          <aside className="card grid content-start gap-3">
            {version && <LabelThumb content={version.content} template={t} />}
            <p className="font-medium">{design.name}</p>
            <dl className="wk-order-facts">
              <div><dt>{w.packaging}</dt><dd>{t.variant.product.name}, {t.variant.name}, {t.name}</dd></div>
              <div><dt>{w.market}</dt><dd>{design.market.name}</dd></div>
              {version && <div><dt>{fmt(w.version, { n: "" }).trim()}</dt><dd>{version.number}</dd></div>}
            </dl>
          </aside>
        </div>

        {orders.length > 0 && (
          <section className="grid gap-3">
            <h2 className="text-2xl">{w.previous}</h2>
            {orders.map((o) => <OrderCard key={o.id} order={o} countries={names} showDesign={false} />)}
          </section>
        )}
      </div>
    </EditorI18nProvider>
  );
}
