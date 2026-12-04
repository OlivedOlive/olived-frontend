import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DesignEditor } from "@/components/studio/DesignEditor";
import { Loading } from "@/components/studio/Loading";
import { StatusBadge } from "@/components/studio/StatusBadge";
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
      <div className="studio-wide grid gap-4">
        <div>
          <Link href="/studio/designs" className="studio-back">{text.pages.myDesigns}</Link>
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="text-4xl">{design.name}</h1>
            <StatusBadge status={design.status} />
          </div>
          <p className="mt-1 text-sm text-mid">
            {design.template.variant.product.name}, {design.template.variant.name}, {design.template.name},{" "}
            {design.market.name}
          </p>
        </div>
        <DesignEditor design={design} />
      </div>
    </EditorI18nProvider>
  );
}
