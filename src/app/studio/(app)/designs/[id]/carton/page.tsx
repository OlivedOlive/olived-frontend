import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CartonEditor } from "@/components/studio/CartonEditor";
import { Loading } from "@/components/studio/Loading";
import { StatusBadge } from "@/components/studio/StatusBadge";
import { StudioGate } from "@/components/studio/StudioGate";
import { apiGet } from "@/lib/studio/api";
import { EDITOR } from "@/lib/studio/i18n/editor";
import { EditorI18nProvider } from "@/lib/studio/i18n/editor-client";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import type { DesignDetail } from "@/lib/studio/types";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getStudioI18n();
  return { title: EDITOR[locale].kit.cartonTitle };
}

export default async function CartonPage({ params }: PageProps<"/studio/designs/[id]/carton">) {
  const { m } = await getStudioI18n();
  return (
    <Suspense fallback={<Loading label={m.common.loading} lines={4} />}>
      <StudioGate page="option:carton" />
      <Carton params={params} />
    </Suspense>
  );
}

async function Carton({ params }: { params: PageProps<"/studio/designs/[id]/carton">["params"] }) {
  const { id } = await params;
  const [{ design }, { m, locale }] = await Promise.all([
    apiGet<{ design: DesignDetail }>(`/designs/${encodeURIComponent(id)}`),
    getStudioI18n(),
  ]);
  const k = EDITOR[locale].kit;
  return (
    <EditorI18nProvider messages={EDITOR[locale]}>
      <div className="studio-wide studio-full grid gap-4">
        <div className="wk-page-head">
          <Link href={`/studio/designs/${design.id}`} className="studio-back">{m.work.backToDesign}</Link>
          <h1>{k.cartonTitle}</h1>
          <StatusBadge status={design.status} />
          <p className="text-sm text-mid"><strong>{design.name}</strong> · {k.cartonLead}</p>
        </div>
        <CartonEditor key={design.id} design={design} />
      </div>
    </EditorI18nProvider>
  );
}
