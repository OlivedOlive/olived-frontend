import type { Metadata } from "next";
import { Suspense } from "react";
import { CopyReference } from "@/components/studio/CopyReference";
import { getStudioI18n } from "@/lib/studio/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.work.mine.reference, robots: { index: false } };
}

/** Opened by the Copy button of an email. It shows only what the address brings, so it needs no login. */
export default function ReferencePage() {
  return (
    <main className="wk-copy-page">
      <Suspense><CopyReference /></Suspense>
    </main>
  );
}
