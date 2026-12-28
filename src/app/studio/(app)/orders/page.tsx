import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/studio/Loading";
import { StudioGate } from "@/components/studio/StudioGate";
import { ConfirmEmail, RequestList } from "@/components/studio/work/MyRequests";
import { OrderCard } from "@/components/studio/work/Orders";
import { localizeHref } from "@/i18n/config";
import { apiGet } from "@/lib/studio/api";
import { countryOptionsFor } from "@/lib/studio/countries";
import { fmt, intlLocale } from "@/lib/studio/i18n/format";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import { requestViews } from "@/lib/studio/request-view";
import type { DesignOrder, MyRequest } from "@/lib/studio/types";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.work.ordersNav };
}

/** "My OLIVED": the website requests of the signed-in person and the label orders of the company, with their steps. */
export default async function OrdersPage() {
  const { m, locale } = await getStudioI18n();
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6">
      <Suspense><StudioGate page="/studio/orders" /></Suspense>
      <div className="wk-mine-head">
        <div>
          <h1 className="text-5xl">{m.work.ordersNav}</h1>
          <p className="mt-1 text-sm text-mid">{m.work.mine.lead}</p>
        </div>
        {/* The website is a different root layout: a plain link, so the page loads in full. */}
        <a href={`${localizeHref(locale, "/contact")}#enquiry`} className="btn min-h-11 px-5">{m.work.mine.newRequest}</a>
      </div>
      <Suspense fallback={<Loading label={m.common.loading} lines={3} />}>
        <Mine />
      </Suspense>
    </div>
  );
}

async function Mine() {
  const [{ orders }, mine, { m, locale }] = await Promise.all([
    apiGet<{ orders: DesignOrder[]; total: number }>("/orders?take=100"),
    apiGet<{ confirmed: boolean; email: string; requests: MyRequest[] }>("/orders/requests"),
    getStudioI18n(),
  ]);
  const w = m.work;
  const names = Object.fromEntries(countryOptionsFor(locale).map((c) => [c.code, c.name]));
  const { requests } = mine;
  const view = await requestViews(locale);
  const totals = [
    { label: w.totals.sent, n: orders.length + requests.length },
    { label: w.totals.confirmed, n: orders.filter((o) => o.status === "CONFIRMED").length + requests.filter((r) => r.state === "ORDER").length },
    { label: w.totals.papers, n: orders.reduce((sum, o) => sum + o.documents.length, 0) + requests.reduce((sum, r) => sum + (r.track?.documents.length ?? 0), 0) },
  ];
  return (
    <>
      <dl className="wk-totals">
        {totals.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.n.toLocaleString(intlLocale(locale))}</dd></div>)}
      </dl>
      <section className="grid gap-3" id="requests">
        <div>
          <h2 className="wk-mine-title">{w.mine.requestsTitle}</h2>
          <p className="text-sm text-mid">{w.mine.requestsLead}</p>
        </div>
        {!mine.confirmed ? <ConfirmEmail email={mine.email} />
          : requests.length ? <RequestList list={requests.map((request) => ({ request, view: view(request) }))} />
          : <p className="card text-mid">{fmt(w.mine.none, { email: mine.email })}</p>}
      </section>
      <section className="grid gap-3" id="labels">
        <h2 className="wk-mine-title">{w.mine.labelsTitle}</h2>
        {orders.length ? orders.map((o) => <OrderCard key={o.id} order={o} countries={names} />) : (
          <div className="card wk-mine-none">
            <p className="text-mid">{w.noOrders}</p>
            <Link href="/studio/designs" className="btn btn-outline min-h-10 px-4">{m.frame.designs}</Link>
          </div>
        )}
      </section>
    </>
  );
}
