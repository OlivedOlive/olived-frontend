import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Box, dateTime, number, Stat } from "@/components/studio/AdminParts";
import { ContentManager, type ContentItem } from "@/components/studio/director/ContentManager";
import { MailSwitches, type MailControl } from "@/components/studio/director/MailSwitches";
import { OptionLocks, type OptionRow } from "@/components/studio/director/OptionLocks";
import { AddStaff, DeleteCompany, PersonActions } from "@/components/studio/director/People";
import { PagesManager, type PageRow } from "@/components/studio/director/PagesManager";
import { Loading } from "@/components/studio/Loading";
import { ShowMore, shownCount } from "@/components/studio/ShowMore";
import { englishCopy } from "@/content/copy";
import dictionary from "@/i18n/dictionaries/en";
import { routeName } from "@/lib/route-names";
import { routes } from "@/lib/routes";
import { apiGet } from "@/lib/studio/api";
import type { Role } from "@/lib/studio/types";

export const metadata: Metadata = { title: "Director" };

type Query = Awaited<PageProps<"/studio/director">["searchParams"]>;
type Overview = {
  people: { total: number; thisWeek: number; active: number; staff: number; clients: number; blocked: number };
  companies: { total: number; empty: number };
  pages: { closed: number };
  waiting: { designs: number; enquiries: number };
  online: { id: string; name: string; email: string; lastSeenAt: string; role: Role | null; company: string | null }[];
};
type Person = {
  id: string; name: string; email: string; avatarUrl: string | null; createdAt: string; lastSeenAt: string | null; blockedAt: string | null;
  role: Role | null; company: string | null; colleagues: number; designs: number; logins: number; active: boolean;
};
type Content = { kinds: { kind: string; total: number; hidden: number; canHide: boolean }[]; hidden: number };
type Option = { key: string; team: boolean; access: OptionRow["access"] };
type Mail = MailControl & { kinds: string[]; inbox: string };
type Entry = { id: string; action: string; createdAt: string; details: Record<string, unknown> | null; user: { id: string; name: string; email: string } | null; organization: { name: string } | null };

const TABS = ["overview", "content", "controls", "emails", "data", "people", "pages", "companies", "activity"] as const;
type Tab = (typeof TABS)[number];
const ROLE: Record<Role, string> = { CLIENT_MEMBER: "Client", CLIENT_ADMIN: "Client admin", OLIVED_REVIEWER: "OLIVED reviewer", OLIVED_ADMIN: "OLIVED admin", OLIVED_DIRECTOR: "Director" };
const SHOW = [["all", "Everyone"], ["active", "Active now"], ["staff", "OLIVED team"], ["clients", "Clients"], ["blocked", "Blocked"]] as const;

const text = (value: string | string[] | undefined, max = 160) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const date = (value: string) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** The owner's own dashboard: who is here, every account, every page and everything that was done. Admins get "not found". */
export default function DirectorPage({ searchParams }: PageProps<"/studio/director">) {
  return (
    <div className="studio-wide grid gap-3">
      <div>
        <p className="ws-section-title">OLIVED Studio</p>
        <h1 className="text-4xl">Director</h1>
      </div>
      <Suspense fallback={<Loading label="Loading the dashboard…" lines={4} />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Dashboard({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const tab: Tab = TABS.includes(query.tab as Tab) ? (query.tab as Tab) : "overview";
  const [overview, content, { options }, mail] = await Promise.all([
    apiGet<Overview>("/director/overview"), apiGet<Content>("/director/content"), apiGet<{ options: Option[] }>("/director/options"), apiGet<Mail>("/director/emails"),
  ]);
  const locked = options.filter((o) => o.access !== "EVERYONE").length;
  const { people, companies, pages } = overview;
  const cards: { id: Tab; label: string; icon: string; value: string; note: string }[] = [
    { id: "overview", label: "Overview", icon: "◎", value: number(people.active), note: "active now" },
    { id: "content", label: "Content", icon: "✦", value: number(content.kinds.reduce((n, k) => n + k.total, 0)), note: `${number(content.hidden)} hidden` },
    { id: "controls", label: "Controls", icon: "⚿", value: number(locked), note: options.some((o) => o.key === "studio" && o.access !== "EVERYONE") ? "Studio closed" : "options locked" },
    { id: "emails", label: "Emails", icon: "✉", value: mail.all ? "Off" : number(mail.off.length), note: mail.all ? "all stopped" : `kinds stopped · ${number(mail.addresses.length)} blocked` },
    { id: "data", label: "Data", icon: "▥", value: "", note: "the database" },
    { id: "people", label: "People", icon: "◉", value: number(people.total), note: `${number(people.staff)} team · ${number(people.clients)} clients` },
    { id: "pages", label: "Pages", icon: "▤", value: number(pages.closed), note: "hidden or deleted" },
    { id: "companies", label: "Companies", icon: "▦", value: number(companies.total), note: `${number(companies.empty)} without people` },
    { id: "activity", label: "Activity", icon: "≡", value: "", note: "everything that was done" },
  ];
  return (
    <>
      <nav className="admin-tabs" aria-label="Director sections">
        {cards.map((card) => (
          <Link key={card.id} href={card.id === "overview" ? "?" : `?tab=${card.id}`} scroll={false} className="admin-tab" aria-current={tab === card.id ? "page" : undefined}>
            <span className="admin-tab-label"><span aria-hidden="true">{card.icon}</span>{card.label}</span>
            <span className="admin-tab-value">{card.value}</span>
            <span className="admin-tab-note">{card.note}</span>
          </Link>
        ))}
      </nav>
      <section className="admin-panel card" aria-label={cards.find((c) => c.id === tab)!.label}>
        {tab === "overview" && <OverviewTab overview={overview} />}
        {tab === "content" && <ContentTab query={query} content={content} />}
        {tab === "controls" && <ControlsTab options={options} />}
        {tab === "emails" && <MailSwitches saved={{ all: mail.all, off: mail.off, addresses: mail.addresses }} kinds={mail.kinds.map((key) => ({ key, ...MAILS[key], note: MAILS[key].note.replace("{inbox}", mail.inbox) }))} />}
        {tab === "data" && <DataTab query={query} />}
        {tab === "people" && <PeopleTab query={query} />}
        {tab === "pages" && <PagesTab />}
        {tab === "companies" && <CompaniesTab query={query} />}
        {tab === "activity" && <ActivityTab query={query} />}
      </section>
    </>
  );
}

// --- Overview -----------------------------------------------------------------------------------

async function OverviewTab({ overview }: { overview: Overview }) {
  const { people, waiting, online } = overview;
  const { entries } = await apiGet<{ entries: Entry[] }>("/director/activity?take=8");
  const areas = [
    { href: "/studio/admin", name: "Designs", note: `${number(waiting.designs)} to review` },
    { href: "/studio/admin?tab=enquiries", name: "Enquiries", note: `${number(waiting.enquiries)} new` },
    { href: "/studio/admin/orders", name: "Order requests", note: "steps and documents" },
    { href: "/studio/admin?tab=visitors", name: "Website visitors", note: "countries, pages, devices" },
    { href: "/studio/admin?tab=system", name: "System", note: "database, jobs, label rules" },
  ];
  return (
    <div className="admin-boxes">
      <Box title="Active now">
        {online.length === 0 ? <p className="text-sm text-mid">Nobody is in the Studio at the moment.</p> : (
          <ul className="admin-list">
            {online.map((p) => (
              <li key={p.id}>
                <span className="grid min-w-0">
                  <span className="truncate font-medium"><i className="dir-dot" aria-hidden="true" />{p.name}</span>
                  <span className="truncate text-xs text-mid">{p.email}{p.company ? ` · ${p.company}` : ""}</span>
                </span>
                {p.role && <span className="admin-pill">{ROLE[p.role]}</span>}
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-mid">Logged in to the Studio and seen in the last 5 minutes. The website’s visitors are counted on their own page.</p>
      </Box>
      <Box title="Latest activity">
        <Entries entries={entries} />
      </Box>
      <Box title="Go to" className="admin-box-narrow">
        <ul className="admin-list">
          {areas.map((a) => (
            <li key={a.href}><Link href={a.href}><span className="font-medium">{a.name} →</span><span className="text-xs text-mid">{a.note}</span></Link></li>
          ))}
        </ul>
        <div className="admin-stats">
          <Stat label="New this week" value={`+${number(people.thisWeek)}`} />
          <Stat label="Blocked" value={number(people.blocked)} />
        </div>
      </Box>
    </div>
  );
}

// --- Content ------------------------------------------------------------------------------------

/** What people make in the Studio and send from the website. `warning`: what goes too when it is deleted. */
const KINDS: Record<string, { name: string; one: string; many: string; about: string; warning: string }> = {
  designs: { name: "Studio designs", one: "design", many: "designs", about: "A hidden design disappears for its client and for the admins, with its orders, share links and notifications.", warning: "Its versions, messages, orders and documents go too." },
  enquiries: { name: "Enquiries", one: "enquiry", many: "enquiries", about: "A hidden enquiry leaves the team’s list, the numbers, the reminders and the buyer’s own page.", warning: "The answers, the files and the order steps go too." },
  answers: { name: "Answers sent", one: "answer", many: "answers", about: "The copies kept under each enquiry. The buyer already has the email; it stays with them.", warning: "Only the copy here goes; the buyer keeps the email." },
  orders: { name: "Order requests", one: "order", many: "orders", about: "A hidden order disappears for its client and for the admins; the design stays.", warning: "The steps and documents go too; the design stays." },
  messages: { name: "Messages", one: "message", many: "messages", about: "What clients and the team write on a design, comments on the label included.", warning: "It leaves the conversation on both sides." },
  notifications: { name: "Notifications", one: "notification", many: "notifications", about: "Every notification in everybody’s bell, clients and team.", warning: "It leaves the person’s bell." },
  links: { name: "Share links", one: "share link", many: "share links", about: "Links that show a design without an account. A deleted link stops opening.", warning: "The link stops opening at once." },
  alerts: { name: "Price alerts", one: "price alert", many: "price alerts", about: "People who asked for an email when the olive oil price moves.", warning: "The person gets no more emails about prices." },
};

async function ContentTab({ query, content }: { query: Query; content: Content }) {
  const now = content.kinds.find((k) => k.kind === query.kind) ?? content.kinds[0];
  const { kind, canHide } = now;
  const words = KINDS[kind];
  const hidden = canHide && query.hidden === "yes";
  const q = text(query.q);
  const { items, total } = await apiGet<{ items: ContentItem[]; total: number }>(
    `/director/content/${kind}?${new URLSearchParams({ take: String(shownCount(query, "content", 24)), ...(hidden ? { hidden: "yes" } : {}), ...(q ? { q } : {}) })}`,
  );
  return (
    <div className="grid gap-3" id="content">
      <div className="admin-chips">
        {content.kinds.map((k) => (
          <Link key={k.kind} href={`?${new URLSearchParams({ tab: "content", kind: k.kind })}`} scroll={false} className="admin-chip" aria-current={k.kind === kind ? "true" : undefined} data-empty={k.total === 0 || undefined}>
            {KINDS[k.kind].name}<span>{number(k.total)}</span>
          </Link>
        ))}
      </div>
      <p className="dir-legend">{words.about}</p>
      <div className="dir-bar">
        {canHide && (
          <div className="admin-chips">
            {[false, true].map((only) => (
              <Link key={String(only)} href={`?${new URLSearchParams({ tab: "content", kind, ...(only ? { hidden: "yes" } : {}), ...(q ? { q } : {}) })}`} scroll={false} className="admin-chip" aria-current={hidden === only ? "true" : undefined}>
                {only ? <>Hidden<span>{number(now.hidden)}</span></> : "All"}
              </Link>
            ))}
          </div>
        )}
        <Search key={kind} tab="content" q={q} label="Name, email or words" extra={{ kind, ...(hidden ? { hidden: "yes" } : {}) }} />
      </div>
      {items.length === 0 ? <p className="admin-empty">{hidden ? "Nothing is hidden here." : q ? "Nothing matches." : "Nothing here yet."}</p>
        : <ContentManager key={kind} kind={kind} one={words.one} many={words.many} warning={words.warning} canHide={canHide} items={items} />}
      <ShowMore query={query} param="content" shown={items.length} total={total} anchor="content" />
    </div>
  );
}

// --- Controls -----------------------------------------------------------------------------------

/** The options of olived-backend/src/modules/studio/options.ts, in the order they are shown. */
const OPTION_GROUPS: { name: string; rows: [key: string, name: string, note: string][] }[] = [
  { name: "Designing a label", rows: [
    ["styles", "Styles", "The ready-made label styles."],
    ["colours", "Colours", "Colour sets, backgrounds and shapes."],
    ["blocks", "Text and shapes", "The buttons that add a text, a field, a box or a line."],
    ["images", "Images and logos", "Uploading pictures and placing them on a label."],
    ["upload", "Ready label", "Uploading a finished label to see it on the bottle."],
    ["translate", "Translation", "The help that translates a text for the market."],
    ["submit", "Send to OLIVED", "Sending a design for review."],
    ["download", "Downloads", "Print files and pictures of the label, carton and photos."],
  ] },
  { name: "Tools of a design", rows: [
    ["history", "Version history", "Earlier versions, and bringing one back."],
    ["share", "Share links", "Making and stopping links."],
    ["copy", "Copy and other bottles", "A second design from an existing one."],
    ["markets", "Other countries", "The same design for more markets."],
    ["carton", "Shipping carton", "The carton designer in 3D."],
    ["photos", "Product photos", "Pictures of the bottle for shops."],
    ["table", "On your table", "The bottle in the room, with the camera."],
    ["compare", "Compare", "Two designs side by side."],
    ["delete", "Delete a design", "Clients deleting their own drafts."],
  ] },
  { name: "Messages and account", rows: [
    ["messages", "Messages", "The conversation on a design, for both sides."],
    ["bell", "Notifications", "The bell and its page."],
    ["team", "Company team", "Clients inviting and removing colleagues."],
    ["profile", "Profile and company", "Changing the name, the picture and the company."],
  ] },
  { name: "The admins’ work", rows: [
    ["admin-review", "Approve designs", "Checking a design and answering the client."],
    ["admin-delete", "Delete designs and users", "The delete buttons of the admins."],
    ["admin-reply", "Answer enquiries", "Sending an answer with files to a buyer."],
    ["admin-status", "Status and notes", "Marking an enquiry answered, won or lost."],
    ["admin-export", "Download for Excel", "The list of enquiries as a file."],
    ["admin-reminders", "Reminder settings", "When the team is reminded of an enquiry."],
    ["admin-orders", "Work on orders", "Steps, documents and answers of an order."],
  ] },
];

function ControlsTab({ options }: { options: Option[] }) {
  const row = (key: string, name: string, note: string): OptionRow => ({ team: false, access: "EVERYONE", ...options.find((o) => o.key === key), key, name, note });
  return (
    <div className="grid gap-4">
      <OptionLocks studio={row("studio", "The whole Studio", "Close it for clients, or for the admins too, and work in it alone. People see a short note instead. The website stays open.")}
        groups={OPTION_GROUPS.map((g) => ({ name: g.name, rows: g.rows.map((r) => row(...r)) }))} />
      <p className="dir-legend">Sign-ups, new designs, orders, help and whole sections of the admin dashboard are under <Link className="underline underline-offset-2" href="?tab=pages">Pages</Link>.</p>
    </div>
  );
}

// --- Emails -------------------------------------------------------------------------------------

const MAILS: Record<string, { name: string; note: string }> = {
  inbox: { name: "New requests, to you", note: "Each form of the website, to {inbox}." },
  confirmation: { name: "Confirmation to the buyer", note: "“We received your request”, with the reference." },
  reply: { name: "Answers to buyers", note: "What the team writes under an enquiry." },
  reminder: { name: "Reminders", note: "Requests nobody answered, to {inbox}." },
  design: { name: "Designs", note: "A design was sent, approved or needs changes." },
  message: { name: "Messages on a design", note: "A new message, to the other side." },
  order: { name: "Orders", note: "New orders, their steps and documents." },
  support: { name: "Questions", note: "The message form of the Help page." },
  invitation: { name: "Invitations", note: "A client invites a colleague." },
  prices: { name: "Price alerts", note: "The olive oil price moved." },
  code: { name: "Security codes", note: "Login of the team, new passwords and confirming an address." },
};

// --- Data ---------------------------------------------------------------------------------------

async function DataTab({ query }: { query: Query }) {
  const { tables } = await apiGet<{ tables: { name: string; rows: number }[] }>("/director/data");
  const table = tables.find((t) => t.name === query.table) ?? tables.find((t) => t.name === "enquiries") ?? tables[0];
  if (!table) return <p className="admin-empty">The database is empty.</p>;
  const q = text(query.q);
  const { columns, rows, total, secret } = await apiGet<{ columns: string[]; rows: string[][]; total: number; secret: number }>(
    `/director/data/${table.name}?${new URLSearchParams({ take: String(shownCount(query, "rows", 24)), ...(q ? { q } : {}) })}`,
  );
  const words = (name: string) => name.replaceAll("_", " ");
  return (
    <div className="grid gap-3" id="data">
      <div className="admin-chips">
        {tables.map((t) => (
          <Link key={t.name} href={`?${new URLSearchParams({ tab: "data", table: t.name })}`} scroll={false} className="admin-chip" aria-current={t.name === table.name ? "true" : undefined} data-empty={t.rows === 0 || undefined}>
            {words(t.name)}<span>{number(t.rows)}</span>
          </Link>
        ))}
      </div>
      <div className="dir-bar">
        <a className="btn btn-outline min-h-10" href={`/api/studio/director/data/${table.name}/export`} download>Download this table</a>
        <Search key={table.name} tab="data" q={q} label={`Search in ${words(table.name)}`} extra={{ table: table.name }} />
      </div>
      <p className="dir-legend">What is saved, newest first, to read and download. To delete, use Content, People or Companies: they take the files along.{secret > 0 && " Passwords and secret codes are never shown."}</p>
      {rows.length === 0 ? <p className="admin-empty">{q ? "Nothing matches." : "Nothing here yet."}</p> : (
        <div className="dir-data" tabIndex={0} role="region" aria-label={words(table.name)}>
          <table>
            <thead><tr>{columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>{rows.map((r, n) => <tr key={n}>{r.map((v, i) => <td key={columns[i]} title={v.length > 40 ? v : undefined}>{v}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      <ShowMore query={query} param="rows" shown={rows.length} total={total} anchor="data" />
    </div>
  );
}

// --- People -------------------------------------------------------------------------------------

async function PeopleTab({ query }: { query: Query }) {
  const show = SHOW.find(([id]) => id === query.show)?.[0] ?? "all";
  const q = text(query.q);
  const { people, total } = await apiGet<{ people: Person[]; total: number }>(
    `/director/people?${new URLSearchParams({ show, take: String(shownCount(query, "people", 24)), ...(q ? { q } : {}) })}`,
  );
  return (
    <div className="grid gap-3" id="people">
      <div className="dir-bar">
        <div className="admin-chips">
          {SHOW.map(([id, label]) => (
            <Link key={id} href={`?${new URLSearchParams({ tab: "people", ...(id === "all" ? {} : { show: id }), ...(q ? { q } : {}) })}`} scroll={false}
              className="admin-chip dir-chip" aria-current={show === id ? "true" : undefined}>{label}</Link>
          ))}
        </div>
        <Search tab="people" q={q} label="Name, email or company" extra={show === "all" ? {} : { show }} />
      </div>
      <AddStaff />
      {people.length === 0 ? <p className="admin-empty">Nobody matches.</p> : (
        <ul className="grid gap-2">
          {people.map((p) => (
            <li key={p.id} className="dir-person" data-blocked={p.blockedAt ? "true" : undefined}>
              <span className="dir-who">
                <span className="truncate font-semibold">{p.active && <i className="dir-dot" aria-hidden="true" />}{p.name}</span>
                <span className="truncate text-xs text-mid">{p.email}</span>
              </span>
              <span className="dir-who">
                <span className="truncate text-sm">{p.company ?? "No company"}</span>
                <span className="text-xs text-mid">{number(p.designs)} design{p.designs === 1 ? "" : "s"} · since {date(p.createdAt)}</span>
              </span>
              <span className="dir-who">
                <span className="text-sm">{p.blockedAt ? <span className="admin-pill admin-pill-bad">Blocked</span> : p.active ? "Active now" : p.lastSeenAt ? dateTime(p.lastSeenAt) : "Not seen yet"}</span>
                <span className="text-xs text-mid"><Link className="underline-offset-2 hover:underline" href={`?tab=activity&person=${p.id}`}>See activity</Link></span>
              </span>
              {p.role === "OLIVED_DIRECTOR" ? <span className="admin-pill admin-pill-good dir-you">Director · only you see this</span>
                : <PersonActions person={{ id: p.id, name: p.name, role: p.role, blocked: Boolean(p.blockedAt), logins: p.logins, designs: p.designs, colleagues: p.colleagues }} />}
            </li>
          ))}
        </ul>
      )}
      <ShowMore query={query} param="people" shown={people.length} total={total} anchor="people" />
    </div>
  );
}

function Search({ tab, q, label, extra = {} }: { tab: Tab; q: string; label: string; extra?: Record<string, string> }) {
  return (
    <form className="dir-search" role="search">
      {Object.entries({ tab, ...extra }).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <input className="input min-h-10" type="search" name="q" defaultValue={q} placeholder={label} aria-label={label} />
      <button type="submit" className="btn min-h-10">Search</button>
      {q && <Link href={`?${new URLSearchParams({ tab, ...extra })}`} className="btn btn-outline min-h-10">Clear</Link>}
    </form>
  );
}

// --- Pages --------------------------------------------------------------------------------------

const PARTS: Record<string, { name: string; note: string }> = {
  "/studio/register": { name: "New sign-ups", note: "Nobody can make a new account; invitations still work." },
  "/studio/designs/new": { name: "New designs", note: "Clients cannot start or copy a design." },
  "/studio/orders": { name: "My OLIVED", note: "Orders and requests of clients." },
  "/studio/share": { name: "Shared design links", note: "Links sent to people without an account stop opening." },
  "/studio/help": { name: "Help and questions", note: "The help page and its message form." },
  "admin:enquiries": { name: "Enquiries", note: "Requests sent from the website." },
  "admin:visitors": { name: "Visitors", note: "The website's numbers." },
  "admin:users": { name: "Users", note: "The list of accounts." },
  "admin:system": { name: "System", note: "Jobs, storage and recent activity." },
  "admin:organizations": { name: "Organisations", note: "The list of companies." },
  "admin:orders": { name: "Order requests", note: "Orders, their steps and documents." },
};

async function PagesTab() {
  const { pages, kept, studio, sections } = await apiGet<{ pages: { path: string; state: "HIDDEN" | "REMOVED" }[]; kept: string[]; studio: string[]; sections: string[] }>("/director/pages");
  const names = { t: dictionary, copy: englishCopy, locale: "en" as const };
  const nameOf = new Map(routes.map((r) => [r.path, routeName(r, names).name]));
  // Grouped by the start of the address, which is also what a main page takes along when it is closed.
  const groups = new Map<string, PageRow[]>();
  for (const { path } of routes) {
    const top = `/${path.split("/")[1]}`;
    const key = routes.some((r) => r.path.startsWith(`${top}/`)) ? top : "";
    groups.set(key, [...(groups.get(key) ?? []), { path, name: nameOf.get(path)!, kept: kept.includes(path) }]);
  }
  const { "": single = [], ...sectionsOfSite } = Object.fromEntries(groups);
  const website = [
    ...Object.entries(sectionsOfSite).map(([top, rows]) => ({ name: nameOf.get(top) ?? "Buyer pages", rows })),
    { name: "Single pages", rows: single },
  ];
  const parts = (keys: string[]) => keys.map((path) => ({ path, name: PARTS[path]?.name ?? path, note: PARTS[path]?.note, kept: false }));
  return (
    <PagesManager website={website} studio={parts(studio)} admin={parts(sections)}
      states={Object.fromEntries(pages.map((p) => [p.path, p.state]))} />
  );
}

// --- Companies ----------------------------------------------------------------------------------

async function CompaniesTab({ query }: { query: Query }) {
  const q = text(query.q);
  const { companies, total } = await apiGet<{ companies: { id: string; name: string; country: string | null; createdAt: string; _count: { memberships: number; designs: number; orders: number } }[]; total: number }>(
    `/director/companies?${new URLSearchParams({ take: String(shownCount(query, "companies", 24)), ...(q ? { q } : {}) })}`,
  );
  return (
    <div className="grid gap-3" id="companies">
      <div className="dir-bar">
        <p className="text-sm text-mid">A company can be deleted when nobody is in it any more.</p>
        <Search tab="companies" q={q} label="Company name" />
      </div>
      {companies.length === 0 ? <p className="admin-empty">No company matches.</p> : (
        <ul className="grid gap-2">
          {companies.map((c) => (
            <li key={c.id} className="dir-person">
              <span className="dir-who">
                <span className="truncate font-semibold">{c.name}</span>
                <span className="text-xs text-mid">Since {date(c.createdAt)}{c.country ? ` · ${c.country}` : ""}</span>
              </span>
              <span className="text-sm">{number(c._count.memberships)} {c._count.memberships === 1 ? "person" : "people"}</span>
              <span className="text-sm">{number(c._count.designs)} designs · {number(c._count.orders)} orders</span>
              {c._count.memberships > 0
                ? <Link className="dir-actions text-sm underline underline-offset-2" href={`?${new URLSearchParams({ tab: "people", q: c.name })}`}>See its people</Link>
                : <DeleteCompany id={c.id} name={c.name} designs={c._count.designs} />}
            </li>
          ))}
        </ul>
      )}
      <ShowMore query={query} param="companies" shown={companies.length} total={total} anchor="companies" />
    </div>
  );
}

// --- Activity -----------------------------------------------------------------------------------

async function ActivityTab({ query }: { query: Query }) {
  const q = text(query.q);
  const person = text(query.person, 40);
  const { entries, total } = await apiGet<{ entries: Entry[]; total: number }>(
    `/director/activity?${new URLSearchParams({ take: String(shownCount(query, "activity", 36)), ...(q ? { q } : {}), ...(person ? { person } : {}) })}`,
  );
  return (
    <div className="grid gap-3" id="activity">
      <div className="dir-bar">
        <p className="text-sm text-mid">
          {person ? <>What {entries[0]?.user?.name ?? "this person"} did. <Link className="underline underline-offset-2" href="?tab=activity">See everyone</Link></> : "Everything done in the Studio, by everyone, newest first."}
        </p>
        <Search tab="activity" q={q} label="Person, company or action" extra={person ? { person } : {}} />
      </div>
      <Entries entries={entries} />
      <ShowMore query={query} param="activity" shown={entries.length} total={total} anchor="activity" />
    </div>
  );
}

/** "user deleted" with who or what it was about, when the entry says so. */
function about(details: Entry["details"]) {
  const said = [details?.name, details?.email, details?.path].filter((v): v is string => typeof v === "string" && v.length > 0);
  return said.join(" · ");
}

function Entries({ entries }: { entries: Entry[] }) {
  if (entries.length === 0) return <p className="text-sm text-mid">Nothing yet.</p>;
  return (
    <ol className="admin-timeline">
      {entries.map((e) => (
        <li key={e.id}>
          <time dateTime={e.createdAt}>{dateTime(e.createdAt)}</time>
          <span>
            <strong>{e.action.replace(/[._]/g, " ")}</strong>{e.user ? ` by ${e.user.name}` : " by a deleted account"}{e.organization ? ` · ${e.organization.name}` : ""}
            {about(e.details) && <span className="block text-xs text-mid">{about(e.details)}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
