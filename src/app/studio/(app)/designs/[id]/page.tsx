import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DesignEditor } from "@/components/studio/DesignEditor";
import { Loading } from "@/components/studio/Loading";
import { ReadyLabelProject } from "@/components/studio/ReadyLabelProject";
import { StatusBadge } from "@/components/studio/StatusBadge";
import { DesignTools } from "@/components/studio/work/DesignTools";
import { apiGet } from "@/lib/studio/api";
import { EDITOR } from "@/lib/studio/i18n/editor";
import { EditorI18nProvider } from "@/lib/studio/i18n/editor-client";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import type { DesignDetail } from "@/lib/studio/types";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getStudioI18n();
  return { title: EDITOR[locale].pages.designMeta };
}

// Everything here depends on the design id, so the whole page streams in behind one boundary.
export default async function DesignPage({ params }: PageProps<"/studio/designs/[id]">) {
  const { locale } = await getStudioI18n();
  return (
    <Suspense fallback={<Loading label={EDITOR[locale].pages.loadingDesign} lines={4} />}>
      <Design params={params} />
    </Suspense>
  );
}

async function Design({ params }: { params: PageProps<"/studio/designs/[id]">["params"] }) {
  const { id } = await params;
  const [{ design }, { locale }] = await Promise.all([
    apiGet<{ design: DesignDetail }>(`/designs/${encodeURIComponent(id)}`),
    getStudioI18n(),
  ]);
  const text = EDITOR[locale];

  return (
    <EditorI18nProvider messages={text}>
      {/* The editor uses the whole width of the screen, with a one-line header above it. */}
      <div className="studio-wide studio-full grid gap-3">
        <div className="studio-design-head">
          <Link href="/studio/designs" className="studio-back">{text.pages.myDesigns}</Link>
          <h1>{design.name}</h1>
          <StatusBadge status={design.status} />
          <DesignTools designId={design.id} status={design.status} productSlug={design.template.variant.product.slug} templateId={design.template.id} />
          <p className="text-sm text-mid">
            {design.template.variant.product.name}, {design.template.variant.name}, {design.template.name},{" "}
            {design.market.name}
          </p>
        </div>
        {design.versions[0]?.content.artwork?.ready ? <ReadyLabelProject key={design.id} design={design} /> : <DesignEditor design={design} />}
      </div>
    </EditorI18nProvider>
  );
}
