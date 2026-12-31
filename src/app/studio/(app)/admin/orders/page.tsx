import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/studio/Loading";
import { dateTime } from "@/components/studio/AdminParts";
import { AdminAddOrder } from "@/components/studio/work/AdminAddOrder";
import { AdminTrack } from "@/components/studio/work/AdminTrack";
import { AddOrderPaper, OrderPapers } from "@/components/studio/work/OrderPapers";
import { OrderCard } from "@/components/studio/work/Orders";
import { RequestAnswers } from "@/components/studio/work/RequestAnswers";
import { TrackSteps } from "@/components/studio/work/TrackSteps";
import { apiGet } from "@/lib/studio/api";
import { requestViews } from "@/lib/studio/request-view";
import { countryOptionsFor } from "@/lib/studio/countries";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import { plur } from "@/lib/studio/i18n/format";
import type { AdminRequest, DesignOrder, OrderStatus } from "@/lib/studio/types";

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
  if (query.list === "requests") return <AdminRequests />;
  const status = STATUSES.find((s) => s === query.status);
  const [{ orders, open }, { m, locale }] = await Promise.all([
    apiGet<{ orders: DesignOrder[]; total: number; open: number }>(`/admin/orders?take=100${status ? `&status=${status}` : ""}`),
    getStudioI18n(),
  ]);
  const names = Object.fromEntries(countryOptionsFor(locale).map((c) => [c.code, c.name]));
  const w = m.work;
  return (
    <>
      <Lists current="labels" />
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

/** Two kinds of order: labels made in the Studio, and what is asked on the website. */
function Lists({ current }: { current: "labels" | "requests" }) {
  return (
    <nav className="flex flex-wrap gap-1.5" aria-label="Kind of order">
      <Link href="/studio/admin/orders" className="admin-chip" aria-current={current === "labels" ? "true" : undefined}>Studio label orders</Link>
      <Link href="/studio/admin/orders?list=requests" className="admin-chip" aria-current={current === "requests" ? "true" : undefined}>Bulk, ORZETA, private label and samples</Link>
    </nav>
  );
}

const KINDS: Record<string, string> = { bulk: "Bulk olive oil", packaged: "ORZETA wholesale", privateLabel: "Private label", distributor: "Distribution", sample: "Samples" };

/** Website requests that became an order, and samples to send. The administration is in English. */
async function AdminRequests() {
  const [{ requests, total }, viewOf] = await Promise.all([
    apiGet<{ requests: AdminRequest[]; total: number }>("/admin/requests?take=100"),
    requestViews("en"),
  ]);
  return (
    <>
      <Lists current="requests" />
      <p className="text-sm text-mid">
        A request appears here when it is marked “Won” in <Link className="underline" href="/studio/admin?tab=enquiries">Enquiries</Link>, or when it asks for samples.
        The client follows the steps in “My OLIVED”, with an account on the same email address.
      </p>
      <div data-option="admin-orders"><AdminAddOrder /></div>
      {requests.length === 0 ? <p className="card text-mid">No order or sample to follow yet.</p> : (
        <div className="grid gap-3">
          {requests.map((r) => {
            const kinds = Array.isArray(r.interests) ? r.interests.map((i) => KINDS[String(i)] ?? String(i)).join(", ") : "";
            const target = `request/${r.id}` as const;
            return (
              <article key={r.id} className="wk-request card">
                <div className="wk-order-head">
                  <div>
                    <h2 className="wk-order-name">{r.company} <span className="font-normal text-mid">· {r.fullName}</span></h2>
                    <p className="text-sm text-mid">{r.reference} · {dateTime(r.receivedAt)} · {r.country} · <a className="underline" href={`mailto:${r.email}`}>{r.email}</a></p>
                  </div>
                  <span className={`wk-pill ${r.account ? "wk-pill-ok" : "wk-pill-gold"}`}>{r.account ? "Has an account" : "No account yet"}</span>
                </div>
                <p className="font-semibold">{kinds}</p>
                <RequestAnswers view={viewOf(r)} words={r.words} wordsTitle="Message from the buyer" orderTitle="What they ask for" />
                <TrackSteps track={r.track} sample={r.sample} />
                <OrderPapers documents={r.track?.documents ?? []} target={target} admin />
                <div data-option="admin-orders"><AddOrderPaper target={target} /></div>
                <div data-option="admin-orders"><AdminTrack target={target} track={r.track} sample={r.sample} email={r.email} /></div>
              </article>
            );
          })}
        </div>
      )}
      {total > requests.length && <p className="text-sm text-mid">The {requests.length} newest of {total} are shown.</p>}
    </>
  );
}
