import { redirect } from "next/navigation";
import { apiGet } from "@/lib/studio/api";
import type { Me } from "@/lib/studio/types";

/** Sends clients away from a page the director closed. The API refuses its requests too. Render it inside <Suspense>. */
export async function StudioGate({ page }: { page: string }) {
  const me = await apiGet<Me>("/auth/me");
  if (me.closed.includes(page) && me.role !== "OLIVED_ADMIN" && me.role !== "OLIVED_REVIEWER") redirect("/studio/designs");
  return null;
}

/** Hides the links and buttons to closed pages, wherever they are in the Studio. */
export async function ClosedStudioLinks() {
  const { closed, role } = await apiGet<Me>("/auth/me");
  if (role === "OLIVED_DIRECTOR") return <style>{".studio-topbar-new{display:none!important}"}</style>;
  const pages = role === "CLIENT_ADMIN" || role === "CLIENT_MEMBER" ? closed.filter((page) => page.startsWith("/studio/")) : [];
  return pages.length > 0 ? <style>{`${pages.map((page) => `.studio-shell a[href^="${page}"]`).join(",")}{display:none!important}`}</style> : null;
}
