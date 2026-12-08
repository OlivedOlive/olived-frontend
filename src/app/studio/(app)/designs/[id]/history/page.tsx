import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LabelThumb } from "@/components/studio/LabelThumb";
import { Loading } from "@/components/studio/Loading";
import { StatusBadge } from "@/components/studio/StatusBadge";
import { RestoreButton } from "@/components/studio/work/RestoreButton";
import { apiGet } from "@/lib/studio/api";
import { EDITOR } from "@/lib/studio/i18n/editor";
import { EditorI18nProvider } from "@/lib/studio/i18n/editor-client";
import { fmt, intlLocale } from "@/lib/studio/i18n/format";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import type { DesignDetail, VersionEntry } from "@/lib/studio/types";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.work.historyTitle };
}

export default async function HistoryPage({ params }: PageProps<"/studio/designs/[id]/history">) {
  const { m } = await getStudioI18n();
  return (
    <Suspense fallback={<Loading label={m.common.loading} lines={4} />}>
      <History params={params} />
    </Suspense>
  );
}

async function History({ params }: { params: PageProps<"/studio/designs/[id]/history">["params"] }) {
  const { id } = await params;
  const path = `/designs/${encodeURIComponent(id)}`;
  const [{ design }, { versions, total }, { m, locale }] = await Promise.all([
    apiGet<{ design: DesignDetail }>(path),
    apiGet<{ versions: VersionEntry[]; total: number }>(`${path}/history`),
    getStudioI18n(),
  ]);
  const w = m.work;
  const editable = design.status === "DRAFT" || design.status === "CHANGES_REQUESTED";
  const when = (value: string) =>
    new Date(value).toLocaleString(intlLocale(locale), { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <EditorI18nProvider messages={EDITOR[locale]}>
      <div className="mx-auto grid w-full max-w-6xl gap-6">
        <div className="grid gap-2">
          <Link href={`/studio/designs/${design.id}`} className="studio-back">{w.backToDesign}</Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-4xl">{w.historyTitle}</h1>
            <StatusBadge status={design.status} />
          </div>
          <p className="text-sm text-mid">{design.name} · {w.historyLead}</p>
          {!editable && <p className="studio-auth-alert text-sm">{w.restoreLocked}</p>}
        </div>

        <ol className="wk-history">
          {versions.map((v, index) => {
            const approval = v.approvals[0];
            const check = v.validationResults[0];
            return (
              <li key={v.id} className="wk-version card" aria-current={index === 0 ? "true" : undefined}>
                <LabelThumb content={v.content} template={design.template} label={fmt(w.version, { n: v.number })} />
                <div className="wk-version-body">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="wk-version-name">{fmt(w.version, { n: v.number })}</strong>
                    {index === 0 && <span className="wk-pill wk-pill-gold">{w.current}</span>}
                    {approval && (
                      <span className={`wk-pill ${approval.decision === "APPROVED" ? "wk-pill-ok" : "wk-pill-off"}`}>
                        {approval.decision === "APPROVED" ? w.approved : w.changes}
                      </span>
                    )}
                    {check && !approval && (
                      <span className={`wk-pill ${check.passed ? "wk-pill-ok" : "wk-pill-off"}`}>{check.passed ? w.checkPassed : w.checkFailed}</span>
                    )}
                  </div>
                  <p className="text-sm text-mid">{when(v.createdAt)} · {fmt(w.savedBy, { name: v.createdBy.name })}</p>
                  {approval?.comment && <p className="wk-version-note">{approval.comment}</p>}
                </div>
                {editable && index > 0 && <RestoreButton designId={design.id} number={v.number} />}
              </li>
            );
          })}
        </ol>
        {total > versions.length && <p className="text-sm text-mid">{fmt(w.showing, { shown: versions.length, total })}</p>}
      </div>
    </EditorI18nProvider>
  );
}
