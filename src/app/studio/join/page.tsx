import type { Metadata } from "next";
import { Suspense } from "react";
import { JoinForm } from "@/components/studio/JoinForm";
import { getStudioI18n } from "@/lib/studio/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.join.meta };
}

// The invitation link carries its token in the address (?token=), so the form reads the address bar.
// No login needed: the link is the proof. Someone already logged in can still accept, as the invited person.
export default function JoinPage() {
  return (
    <Suspense>
      <JoinForm />
    </Suspense>
  );
}
