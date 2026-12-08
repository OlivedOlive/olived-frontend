import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/studio/Loading";
import { OrderCard } from "@/components/studio/work/Orders";
import { apiGet } from "@/lib/studio/api";
import { countryOptionsFor } from "@/lib/studio/countries";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import { plur } from "@/lib/studio/i18n/format";
import type { DesignOrder, OrderStatus } from "@/lib/studio/types";

const STATUSES: OrderStatus[] = ["RECEIVED", "CONFIRMED", "CANCELLED"];

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.work.adminOrders };
}

export default async function AdminOrdersPage({ searchParams }: PageProps<"/studio/admin/orders">) {
  const { m } = await getStudioI18n();
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-5">
      <div>
        <Link href="/studio/admin" className="studio-back">{m.frame.admin}</Link>
        <h1 className="text-5xl">{m.work.adminOrders}</h1>
        <p className="mt-1 text-sm text-mid">{m.work.adminOrdersLead}</p>
      </div>
      <Suspense fallback={<Loading label={m.common.loading} lines={3} />}>
        <AdminOrders searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function AdminOrders({ searchParams }: { searchParams: PageProps<"/studio/admin/orders">["searchParams"] }) {
  const query = await searchParams;
  const status = STATUSES.find((s) => s === query.status);
  const [{ orders, open }, { m, locale }] = await Promise.all([
    apiGet<{ orders: DesignOrder[]; total: number; open: number }>(`/admin/orders?take=100${status ? `&status=${status}` : ""}`),
    getStudioI18n(),
  ]);
  const names = Object.fromEntries(countryOptionsFor(locale).map((c) => [c.code, c.name]));
  const w = m.work;
  return (
    <>
      <nav className="studio-segment flex-wrap" aria-label={w.adminOrders}>
        <Link href="/studio/admin/orders" aria-current={!status ? "page" : undefined}>{w.all}</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/studio/admin/orders?status=${s}`} aria-current={status === s ? "page" : undefined}>
            {w.orderStatus[s]}{s === "RECEIVED" && open > 0 ? ` · ${plur(locale, w.open, open)}` : ""}
          </Link>
        ))}
      </nav>
      {orders.length === 0 ? (
        <p className="card text-mid">{w.noOrders}</p>
      ) : (
        <div className="grid gap-3">{orders.map((o) => <OrderCard key={o.id} order={o} countries={names} admin />)}</div>
      )}
    </>
  );
}
