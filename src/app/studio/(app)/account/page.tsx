import type { Metadata } from "next";
import { Suspense } from "react";
import { ChangePasswordForm } from "@/components/studio/ChangePasswordForm";
import { CompanyForm } from "@/components/studio/CompanyForm";
import { Loading } from "@/components/studio/Loading";
import { ProfileForm } from "@/components/studio/ProfileForm";
import { TeamSection, type Team } from "@/components/studio/TeamSection";
import { apiGet } from "@/lib/studio/api";
import { countryOptionsFor } from "@/lib/studio/countries";
import { isAdminRole, staffRole } from "@/lib/studio/staff-role";
import type { Me } from "@/lib/studio/types";
import { getStudioI18n } from "@/lib/studio/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.meta.account };
}

export default async function AccountPage() {
  const { m } = await getStudioI18n();
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-5">
      <div>
        <p className="ws-section-title">{m.account.kicker}</p>
        <h1 className="text-5xl">{m.account.title}</h1>
      </div>
      <Suspense fallback={<Loading label={m.account.loading} />}>
        <Account />
      </Suspense>
    </div>
  );
}

async function Account() {
  const [me, { locale, m }] = await Promise.all([apiGet<Me>("/auth/me"), getStudioI18n()]);
  const t = m.account;
  // The team is a client company's; OLIVED staff are managed on the admin page.
  const isClient = me.role === "CLIENT_ADMIN" || me.role === "CLIENT_MEMBER";
  const team = isClient ? await apiGet<Team>("/team") : null;
  const role = staffRole(m, me.role);
  return (
    <>
      <section className="admin-section" id="profile">
        <h2 className="admin-section-title">{t.profile}</h2>
        <div data-option="profile"><ProfileForm user={me.user} /></div>
        <dl className="admin-facts-list mt-2">
          <div><dt>{t.email}</dt><dd dir="ltr">{me.user.email}</dd></div>
          {role && <div><dt>{t.role}</dt><dd>{role}</dd></div>}
        </dl>
      </section>
      <section className="admin-section" id="company" data-option="profile">
        <h2 className="admin-section-title">{t.company}</h2>
        <p className="text-sm text-mid">{t.companyLead}</p>
        <CompanyForm key={me.organization.id} company={me.organization} countries={countryOptionsFor(locale)}
          canEdit={me.role === "CLIENT_ADMIN" || isAdminRole(me.role)} />
      </section>
      {team && (
        <section className="admin-section" id="team" data-option="team">
          <h2 className="admin-section-title">{m.team.title}</h2>
          <TeamSection team={team} meId={me.user.id} />
        </section>
      )}
      <section className="admin-section" id="password">
        <h2 className="admin-section-title">{t.password}</h2>
        <p className="text-sm text-mid">{t.passwordLead}</p>
        <ChangePasswordForm />
      </section>
    </>
  );
}
