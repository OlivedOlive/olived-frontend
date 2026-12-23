import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewPreview } from "@/components/studio/PackagingPreview";
import { Loading } from "@/components/studio/Loading";
import { ReviewActions } from "@/components/studio/ReviewActions";
import { apiGet } from "@/lib/studio/api";
import type { ReviewDesign } from "@/lib/studio/types";

export const metadata: Metadata = { title: "Review" };

export default function ReviewPage() {
  return (
    <div className="grid gap-6">
      <h1 className="text-4xl">Waiting for review</h1>
      <Suspense fallback={<Loading label="Loading designs to review…" />}>
        <ReviewQueue />
      </Suspense>
    </div>
  );
}

async function ReviewQueue() {
  const { designs } = await apiGet<{ designs: ReviewDesign[] }>("/review/designs");

  if (designs.length === 0) return <p className="text-mid">Nothing is waiting for review.</p>;

  return designs.map((design) => {
    const version = design.versions[0];
    const points = version?.validationResults[0]?.issues ?? [];
    return (
      <article key={design.id} className="card grid gap-6 md:grid-cols-2">
        <div className="grid content-start gap-4">
          <div>
            <h2 className="text-2xl">{design.name}</h2>
            <p className="text-sm text-mid">
              {design.organization.name}, {design.template.name}, {design.market.name}
            </p>
          </div>
          {points.length > 0 && (
            <section className="grid gap-2">
              <h3 className="font-semibold">Points to check before you approve</h3>
              <ul className="admin-issues">
                {points.map((point, n) => (
                  <li key={n} data-tone="warn"><span aria-hidden="true">!</span>{point.message}</li>
                ))}
              </ul>
            </section>
          )}
          {version && <ReviewActions designId={design.id} versionId={version.id} />}
        </div>
        {version && (
          <ReviewPreview content={version.content} template={design.template} marketCode={design.market.code} />
        )}
      </article>
    );
  });
}
