import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CompareDesigns, type Comparable } from "@/components/studio/CompareDesigns";
import { Loading } from "@/components/studio/Loading";
import { StudioGate } from "@/components/studio/StudioGate";
import { apiGet } from "@/lib/studio/api";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import type { DesignContent, DesignSummary } from "@/lib/studio/types";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.designs.compareTitle };
}

type Search = Promise<{ a?: string | string[] }>;

export default async function ComparePage({ searchParams }: { searchParams: Search }) {
  const { m } = await getStudioI18n();
  const t = m.designs;
  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <Link href="/studio/designs" className="justify-self-start text-sm font-semibold underline">{t.title}</Link>
        <h1 className="text-4xl">{t.compareTitle}</h1>
        <p className="text-mid">{t.compareLead}</p>
      </div>
      <Suspense fallback={<Loading label={t.loading} />}>
        <StudioGate page="option:compare" />
      <Compare searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** The company's own designs only: the list comes from the API, which filters on the account. */
async function Compare({ searchParams }: { searchParams: Search }) {
  const [{ a }, { designs }] = await Promise.all([searchParams, apiGet<{ designs: (DesignSummary & { versions?: { content: DesignContent }[] })[] }>("/designs")]);
  const drawn = designs.flatMap(({ versions, ...design }): Comparable[] => (versions?.[0] ? [{ ...design, content: versions[0].content }] : []));
  if (drawn.length < 2) redirect("/studio/designs");
  const first = drawn.find((d) => d.id === a) ?? drawn[0]!;
  return <CompareDesigns designs={drawn} first={first.id} second={drawn.find((d) => d.id !== first.id)!.id} />;
}
