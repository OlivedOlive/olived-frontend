import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DesignCardActions } from "@/components/studio/DesignCardActions";
import { KeptLabel } from "@/components/studio/KeptLabel";
import { LabelThumb } from "@/components/studio/LabelThumb";
import { Loading } from "@/components/studio/Loading";
import { apiGet } from "@/lib/studio/api";
import { intlLocale, plur } from "@/lib/studio/i18n/format";
import type { Messages } from "@/lib/studio/i18n/messages/en";
import type { StudioLocale } from "@/lib/studio/i18n/config";
import type { Me, DesignContent, DesignStatus, DesignSummary } from "@/lib/studio/types";
import { getStudioI18n } from "@/lib/studio/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.meta.designs };
}

/** A project as the list sends it: with its latest content, to draw the label picture. */
type Project = DesignSummary & { versions?: { number: number; content: DesignContent; createdAt: string }[] };

/** What the buttons of a card need, without the label itself: it can be large. */
function summary(design: Project): DesignSummary {
  const copy = { ...design };
  delete copy.versions;
  return copy;
}

const TONE: Record<DesignStatus, string> = { DRAFT: "draft", SUBMITTED: "review", CHANGES_REQUESTED: "changes", APPROVED: "approved" };

const updated = (value: string, locale: StudioLocale, t: Messages["designs"]) => {
  const days = Math.floor((Date.now() - new Date(value).getTime()) / 86400000);
  if (days <= 0) return t.updatedToday;
  if (days === 1) return t.updatedYesterday;
  if (days < 7) return plur(locale, t.updatedDays, days);
  const date = new Date(value).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "short", year: "numeric" });
  return t.updatedOn.replace("{date}", date);
};

export default async function DesignsPage() {
  const { m } = await getStudioI18n();
  return (
    <div className="grid gap-6">
      <Suspense fallback={<Loading label={m.designs.loading} />}>
        <DesignList />
      </Suspense>
    </div>
  );
}

async function DesignList() {
  // "Updated 3 days ago" depends on today's date, so this list is rendered when the page is opened.
  await connection();
  const [{ user, role }, { designs }, { locale, m }] = await Promise.all([apiGet<Me>("/auth/me"), apiGet<{ designs: Project[] }>("/designs"), getStudioI18n()]);
  if (role === "OLIVED_DIRECTOR") redirect("/studio/director");
  const t = m.designs;
  const drawn = designs.filter((d) => d.versions?.length).length;
  const count = (status: DesignStatus) => designs.filter((d) => d.status === status).length;

  return (
    <>
      <div className="studio-launch studio-projects-hero">
        <div className="grid gap-3">
          <h1 className="max-w-xl text-5xl sm:text-6xl">{t.title}</h1>
          {designs.length > 0 && (
            <p className="studio-projects-summary">
              <span>{plur(locale, t.projects, designs.length)}</span>
              {count("CHANGES_REQUESTED") > 0 && <span data-tone="changes">{plur(locale, t.needChanges, count("CHANGES_REQUESTED"))}</span>}
              {count("SUBMITTED") > 0 && <span data-tone="review">{plur(locale, t.inReview, count("SUBMITTED"))}</span>}
              {count("APPROVED") > 0 && <span data-tone="approved">{plur(locale, t.approved, count("APPROVED"))}</span>}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/studio/designs/new" className="btn bg-paper text-ink">＋ {t.newDesign}</Link>
          <Link href="/studio/designs/new?label=ready" className="btn ready-launch">↑ {t.uploadLabel}</Link>
          {drawn > 1 && <Link href="/studio/designs/compare" className="btn ready-launch">{t.compare}</Link>}
        </div>
      </div>

      <KeptLabel userId={user.id} text={t.waitingLabel} action={t.waitingAction} drop={t.waitingDrop} />

      {designs.length === 0 ? (
        <Link href="/studio/designs/new" className="studio-project-new studio-project-empty">
          <span className="studio-project-plus" aria-hidden="true">＋</span>
          <span className="text-lg font-semibold">{t.emptyTitle}</span>
          <span className="text-sm text-mid">{t.emptyText}</span>
        </Link>
      ) : (
        <ul className="studio-projects">
          <li>
            <Link href="/studio/designs/new" className="studio-project-new">
              <span className="studio-project-plus" aria-hidden="true">＋</span>
              <span className="font-semibold">{t.newDesign}</span>
              <span className="text-xs text-mid">{t.newCardText}</span>
            </Link>
          </li>
          <li>
            <Link href="/studio/designs/new?label=ready" className="studio-project-new">
              <span className="studio-project-plus" aria-hidden="true">↑</span>
              <span className="font-semibold">{t.uploadLabel}</span>
              <span className="text-xs text-mid">{t.uploadText}</span>
            </Link>
          </li>
          {designs.map((design) => {
            const status = { ...t.state[design.status], tone: TONE[design.status] };
            const content = design.versions?.[0]?.content;
            return (
              <li key={design.id}>
                <Link href={`/studio/designs/${design.id}`} className="studio-project" data-tone={status.tone}>
                  <span className="studio-project-head">
                    <span className="studio-project-code" aria-hidden="true">{design.market.code}</span>
                    <span className="studio-project-country">{design.market.name}</span>
                    <span className="studio-project-status" data-tone={status.tone}>{status.label}</span>
                  </span>
                  <span className="studio-project-art">
                    {content ? <LabelThumb content={content} template={design.template} label={t.thumb} /> : <span className="text-sm text-mid">{t.noArtwork}</span>}
                  </span>
                  <span className="studio-project-body">
                    <span className="studio-project-name">{design.name}</span>
                    <span className="text-sm text-mid">{design.template.variant.product.name} · {design.template.variant.name}</span>
                    <span className="text-xs text-mid">{updated(design.updatedAt, locale, t)}</span>
                    <span className="studio-project-action">{status.action} <span className="studio-arrow" aria-hidden="true">→</span></span>
                  </span>
                </Link>
                <DesignCardActions design={summary(design)} comparable={drawn > 1 && Boolean(content)} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
