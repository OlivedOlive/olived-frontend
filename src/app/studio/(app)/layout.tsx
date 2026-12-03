import Link from "next/link";
import { Suspense } from "react";
import { KeepSession } from "@/components/studio/KeepSession";
import { LanguageSwitcher } from "@/components/studio/LanguageSwitcher";
import { LogoutButton } from "@/components/studio/LogoutButton";
import { NotificationBell } from "@/components/studio/NotificationBell";
import { StudioMark } from "@/components/studio/StudioMark";
import { StudioNav, type NavItem } from "@/components/studio/StudioNav";
import { apiGet } from "@/lib/studio/api";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import type { Messages } from "@/lib/studio/i18n/messages/en";
import { staffRole } from "@/lib/studio/staff-role";
import type { Me } from "@/lib/studio/types";

const designsItem = (m: Messages): NavItem => ({ href: "/studio/designs", label: m.frame.designs, icon: "designs" });
const helpItem = (m: Messages): NavItem => ({ href: "/studio/help", label: m.frame.help, icon: "help" });

// The header frame is static, so it shows at once; only the parts that depend on who is
// logged in wait for the API. Each page puts its own data behind a Suspense boundary too.
export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const { m } = await getStudioI18n();
  return (
    <div className="studio-shell min-h-screen">
      <header className="studio-topbar">
        <div className="studio-topbar-inner">
          <Link href="/studio/designs" className="studio-brand" aria-label={m.frame.brandLabel}>
            <StudioMark />
            <span className="studio-brand-name">OLIVED <span>Studio</span></span>
          </Link>
          <Suspense fallback={<StudioNav label={m.frame.nav} items={[designsItem(m), helpItem(m)]} />}>
            <Navigation />
          </Suspense>
          <div className="studio-topbar-end">
            <Link href="/studio/designs/new" className="studio-topbar-new">
              <span aria-hidden="true">＋</span> {m.frame.newDesign}
            </Link>
            <LanguageSwitcher compact />
            <NotificationBell />
            <Suspense fallback={<span className="studio-account studio-account-loading" aria-hidden />}>
              <Account />
            </Suspense>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
      <KeepSession />
    </div>
  );
}

// fetch() calls with the same URL and headers in one render are deduplicated, so both
// components below share a single /auth/me request.
async function Navigation() {
  const [me, { m }] = await Promise.all([apiGet<Me>("/auth/me"), getStudioI18n()]);
  const items = [designsItem(m)];
  if (me.role === "OLIVED_REVIEWER") items.push({ href: "/studio/review", label: m.frame.review, icon: "review" });
  if (me.role === "OLIVED_ADMIN") items.push({ href: "/studio/admin", label: m.frame.admin, icon: "admin" });
  items.push(helpItem(m));
  return <StudioNav label={m.frame.nav} items={items} />;
}

async function Account() {
  const [me, { m }] = await Promise.all([apiGet<Me>("/auth/me"), getStudioI18n()]);
  const role = staffRole(m, me.role);
  const initials = me.user.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]!.toUpperCase()).join("") || "?";
  return (
    <div className="studio-account">
      <Link href="/studio/account" className="studio-account-link" title={m.frame.accountTitle}>
        <span className={`studio-avatar${me.user.avatarUrl ? " has-picture" : ""}`} aria-hidden="true">
          {me.user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- a private image behind the login, not optimisable
            <img src={me.user.avatarUrl} alt="" />
          ) : (
            initials
          )}
        </span>
        <span className="studio-account-text">
          <span className="studio-account-name">{me.user.name}</span>
          {/* Clients see only their company; the OLIVED team also sees its role. */}
          <span className="studio-account-org">{me.organization.name}{role ? ` · ${role}` : ""}</span>
        </span>
      </Link>
      <LogoutButton />
    </div>
  );
}
