import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/studio/Loading";
import { ReviewPreview } from "@/components/studio/PackagingPreview";
import { StudioMark } from "@/components/studio/StudioMark";
import { OnTable } from "@/components/studio/work/OnTable";
import { apiUrl } from "@/lib/site";
import { EDITOR } from "@/lib/studio/i18n/editor";
import { EditorI18nProvider } from "@/lib/studio/i18n/editor-client";
import { fmt, intlLocale } from "@/lib/studio/i18n/format";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import type { SharedDesign } from "@/lib/studio/types";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  // A shared link is private: never indexed, and never sent on as a referrer.
  return { title: m.work.sharedTitle, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

/** A read-only design for someone without an account, opened from a share link. */
export default async function SharedPage({ params }: PageProps<"/studio/share/[token]">) {
  const { m } = await getStudioI18n();
  return (
    <div className="wk-shared-shell">
      <header className="wk-shared-top">
        <span className="studio-brand">
          <StudioMark />
          <span className="studio-brand-name">OLIVED <span>Studio</span></span>
        </span>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <Suspense fallback={<Loading label={m.common.loading} lines={4} />}>
          <Shared params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function load(token: string): Promise<SharedDesign | null> {
  const res = await fetch(`${apiUrl}/api/studio/share/${encodeURIComponent(token)}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Share link answered ${res.status}`);
  return res.json();
}

async function Shared({ params }: { params: PageProps<"/studio/share/[token]">["params"] }) {
  const { token } = await params;
  const [data, { m, locale }] = await Promise.all([load(token), getStudioI18n()]);
  const w = m.work;
  const date = (value: string) => new Date(value).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "long", year: "numeric" });

  if (!data || !data.design.version) {
    return (
      <div className="card mx-auto grid max-w-xl gap-3 text-center">
        <h1 className="text-3xl">{w.sharedGone}</h1>
        <p className="text-mid">{w.sharedGoneLead}</p>
        <Link href="/" className="btn btn-outline justify-self-center">{m.common.backToWebsite}</Link>
      </div>
    );
  }

  const { design, share } = data;
  const version = design.version!;
  const t = design.template;
  return (
    <EditorI18nProvider messages={EDITOR[locale]}>
      <div className="grid gap-6">
        <div className="grid gap-1">
          <p className="ws-section-title">{fmt(w.sharedBy, { company: design.company })}</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-4xl">{design.name}</h1>
            <span className={`wk-pill ${design.status === "APPROVED" ? "wk-pill-ok" : "wk-pill-gold"}`}>{m.status[design.status]}</span>
          </div>
          <p className="text-sm text-mid">
            {t.variant.product.name}, {t.variant.name}, {t.name} · {design.market.name}
          </p>
          <p className="text-sm text-mid">{fmt(w.sharedNote, { n: version.number, date: date(version.createdAt) })}</p>
        </div>
        <OnTable content={version.content} template={t} />
        <section className="card">
          <ReviewPreview content={version.content} template={t} marketCode={design.market.code} />
        </section>
        <p className="text-xs text-mid">{fmt(w.sharedUntil, { date: date(share.expiresAt) })} · {w.madeWith}</p>
      </div>
    </EditorI18nProvider>
  );
}
