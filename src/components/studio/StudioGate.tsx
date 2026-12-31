import { redirect } from "next/navigation";
import { apiGet } from "@/lib/studio/api";
import type { Me } from "@/lib/studio/types";

/**
 * Sends people away from a page the director closed: clients from a page of the Studio, everyone it is locked for
 * from the page of an option ("option:carton"). The API refuses its requests too. Render it inside <Suspense>.
 */
export async function StudioGate({ page }: { page: string }) {
  const me = await apiGet<Me>("/auth/me");
  if (me.closed.includes(page) && (page.startsWith("option:") || (me.role !== "OLIVED_ADMIN" && me.role !== "OLIVED_REVIEWER"))) redirect("/studio/designs");
  return null;
}

/** Where the buttons of an option are, besides the elements marked with data-option="…". */
const OPTION_BUTTONS: Record<string, string> = {
  styles: '.le-rail-item[data-key="styles"],.le-panel[data-key="styles"]',
  colours: '.le-rail-item[data-key="colours"],.le-panel[data-key="colours"],.le-edit-shapes',
  translate: ".studio-translate-open,.studio-translate",
  messages: ".studio-thread",
  history: 'a[href^="/studio/designs/"][href$="/history"]',
  carton: 'a[href^="/studio/designs/"][href$="/carton"]',
  photos: 'a[href^="/studio/designs/"][href$="/photos"]',
  compare: 'a[href^="/studio/designs/compare"]',
  upload: 'a[href*="label=ready"],.ready-choice',
  bell: '.studio-bell-wrap,a[href="/studio/notifications"]',
  "admin-reply": '.admin-answer,a[href^="#reply-"]',
  "admin-status": ".admin-enquiry-action",
  "admin-export": 'a[href*="/enquiries/export"]',
};

/** Hides the links and buttons to what the director closed, wherever they are in the Studio. While the whole Studio is closed, only its note is left. */
export async function ClosedStudioLinks() {
  const { closed, role } = await apiGet<Me>("/auth/me");
  if (role === "OLIVED_DIRECTOR") return <style>{".studio-topbar-new{display:none!important}"}</style>;
  if (closed.includes("option:studio")) redirect("/studio/closed");
  const pages = role === "CLIENT_ADMIN" || role === "CLIENT_MEMBER" ? closed.filter((page) => page.startsWith("/studio/")) : [];
  const options = closed.filter((key) => key.startsWith("option:")).map((key) => key.slice("option:".length));
  const hidden = [
    ...pages.map((page) => `a[href^="${page}"]`),
    ...options.flatMap((key) => [`[data-option="${key}"]`, ...(OPTION_BUTTONS[key]?.split(",") ?? [])]),
  ];
  return hidden.length > 0 ? <style>{`${hidden.map((one) => `.studio-shell ${one}`).join(",")}{display:none!important}`}</style> : null;
}
