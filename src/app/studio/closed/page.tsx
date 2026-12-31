import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoutButton } from "@/components/studio/LogoutButton";
import { StudioMark } from "@/components/studio/StudioMark";
import { getMe } from "@/lib/studio/api";
import { getStudioI18n } from "@/lib/studio/i18n/server";

/** All that is left of the Studio while the director keeps it for itself. */
export default function StudioClosedPage() {
  return (
    <Suspense>
      <StudioClosed />
    </Suspense>
  );
}

async function StudioClosed() {
  const [me, { m }] = await Promise.all([getMe(), getStudioI18n()]);
  if (!me?.closed.includes("option:studio")) redirect("/studio/designs");
  return (
    <main className="px-4">
      <section className="studio-closed card">
        <StudioMark />
        <h1>{m.frame.closedTitle}</h1>
        <p>{m.frame.closedText} <a href="mailto:contact@olived.tn">contact@olived.tn</a></p>
        <LogoutButton />
      </section>
    </main>
  );
}
