import { AdminDeleteAction } from "@/components/studio/AdminDeleteAction";
import { ShowMore, shownCount } from "@/components/studio/ShowMore";
import { StatusBadge } from "@/components/studio/StatusBadge";
import { apiGet } from "@/lib/studio/api";
import { isAdminRole } from "@/lib/studio/staff-role";
import type { DesignStatus, Role } from "@/lib/studio/types";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  memberships: { role: Role; organization: { name: string } }[];
  designsCreated: { id: string; name: string; status: DesignStatus; market: { name: string } }[];
  _count: { designsCreated: number; versions: number; approvals: number };
};

type Query = Record<string, string | string[] | undefined>;

/** The newest users first, a page at a time (`?users=24`). */
export async function AdminUsers({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const { users, total } = await apiGet<{ users: AdminUser[]; total: number }>(
    `/admin/users?take=${shownCount(query, "users", 20)}`,
  );
  return (
    <section id="users" className="grid scroll-mt-24 gap-3">
      <h2 className="text-3xl">Users <span className="text-sm text-mid">({total})</span></h2>
      {users.map((user) => <UserCard key={user.id} user={user} />)}
      <ShowMore query={query} param="users" shown={users.length} total={total} anchor="users" />
    </section>
  );
}

function UserCard({ user }: { user: AdminUser }) {
  const staff = user.memberships.some(({ role }) => isAdminRole(role) || role === "OLIVED_REVIEWER");
  const linked = Object.values(user._count).some(Boolean);
  return (
    <details className="card">
      <summary className="cursor-pointer text-sm">
        <strong>{user.name}</strong> · {user.email} · {user.designsCreated.length} designs
      </summary>
      <div className="mt-4 grid gap-3">
        {user.memberships.map(({ organization, role }, index) => (
          <p className="text-sm text-mid" key={index}>{organization.name} · {role.replaceAll("_", " ").toLowerCase()}</p>
        ))}
        {user.designsCreated.length === 0 ? <p className="text-sm text-mid">This user has no design requests.</p> : (
          <ul className="grid gap-2">
            {user.designsCreated.map((design) => (
              <li key={design.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-sand p-3 text-sm">
                <a href={`/studio/admin/designs/${design.id}`} className="underline">{design.name} · {design.market.name}</a>
                <StatusBadge status={design.status} />
              </li>
            ))}
          </ul>
        )}
        {staff ? <p className="text-sm text-mid">Protected staff account.</p>
          : linked ? <p className="text-sm text-mid">Remove linked designs before deleting this user.</p>
          : <AdminDeleteAction id={user.id} type="user" name={user.name} />}
      </div>
    </details>
  );
}
