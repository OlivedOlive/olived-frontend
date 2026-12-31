import { StudioGate } from "@/components/studio/StudioGate";
import { Suspense } from "react";
import type { Metadata } from "next";
import { NotificationsList } from "@/components/studio/DesignMessages";
import { getStudioI18n } from "@/lib/studio/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.meta.notifications };
}

export default async function NotificationsPage() {
  const { m } = await getStudioI18n();
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-5">
      <div>
        <p className="ws-section-title">{m.account.kicker}</p>
        <h1 className="text-5xl">{m.notes.title}</h1>
        <p className="mt-1 text-sm text-mid">{m.notes.lead}</p>
      </div>
      <Suspense><StudioGate page="option:bell" /></Suspense>
      <NotificationsList />
    </div>
  );
}
