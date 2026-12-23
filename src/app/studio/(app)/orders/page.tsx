import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/studio/Loading";
import { OrderCard } from "@/components/studio/work/Orders";
import { apiGet } from "@/lib/studio/api";
import { countryOptionsFor } from "@/lib/studio/countries";
import { intlLocale } from "@/lib/studio/i18n/format";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import type { DesignOrder } from "@/lib/studio/types";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.work.ordersNav };
}

export default async function OrdersPage() {
  const { m } = await getStudioI18n();
  return (
    <div className="mx-auto grid w-full max-w-4xl gap-5">
      <div>
        <p className="ws-section-title">{m.work.ordersNav}</p>
        <h1 className="text-5xl">{m.work.ordersTitle}</h1>
        <p className="mt-1 text-sm text-mid">{m.work.ordersLead}</p>
      </div>
      <Suspense fallback={<Loading label={m.common.loading} lines={3} />}>
        <OrderList />
      </Suspense>
    </div>
  );
}

async function OrderList() {
  const [{ orders }, { m, locale }] = await Promise.all([
    apiGet<{ orders: DesignOrder[]; total: number }>("/orders?take=100"),
    getStudioI18n(),
  ]);
  const names = Object.fromEntries(countryOptionsFor(locale).map((c) => [c.code, c.name]));
  if (!orders.length) {
    return (
      <div className="card grid gap-3 text-center">
        <p className="text-mid">{m.work.noOrders}</p>
        <Link href="/studio/designs" className="btn btn-outline justify-self-center">{m.frame.designs}</Link>
      </div>
    );
  }
  const totals = [
    { label: m.work.totals.sent, n: orders.length },
    { label: m.work.totals.confirmed, n: orders.filter((o) => o.status === "CONFIRMED").length },
    { label: m.work.totals.papers, n: orders.reduce((sum, o) => sum + o.documents.length, 0) },
  ];
  return (
    <>
      <dl className="wk-totals">
        {totals.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.n.toLocaleString(intlLocale(locale))}</dd></div>)}
      </dl>
      <div className="grid gap-3">{orders.map((o) => <OrderCard key={o.id} order={o} countries={names} />)}</div>
    </>
  );
}
