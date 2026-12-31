import Link from "next/link";
import { AdminEnquiryAction } from "@/components/studio/AdminEnquiryAction";
import { AdminReply, type SentReply } from "@/components/studio/AdminReply";
import { dateTime, number } from "@/components/studio/AdminParts";
import { CopyButton } from "@/components/CopyButton";
import { RequestAnswers } from "@/components/studio/work/RequestAnswers";
import { ShowMore, shownCount } from "@/components/studio/ShowMore";
import { apiGet } from "@/lib/studio/api";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/studio/enquiry-status";
import { requestViews } from "@/lib/studio/request-view";
import type { RequestParts } from "@/lib/studio/types";

/** A message sent from the website's forms. */
type Enquiry = RequestParts & {
  id: string; reference: string; source: string; fullName: string; company: string; email: string; phone: string; country: string;
  interests: unknown; hasArtwork: boolean; mailed: boolean; handledAt: string | null; receivedAt: string;
  replies?: SentReply[];
  status: EnquiryStatus; note: string | null; page: string; landing: string; referrer: string;
};
type EnquiryPage = { enquiries: Enquiry[]; total: number; open: number; waiting: number; byStatus: Record<EnquiryStatus, number> };
type Query = Record<string, string | string[] | undefined>;

/** The status a filter counts; "waiting" has its own count. */
const STATES = [["open", "New", "NEW"], ["waiting", "No answer yet", "waiting"], ["answered", "Answered", "ANSWERED"], ["won", "Won", "WON"], ["lost", "Not won", "LOST"], ["all", "All", null]] as const;
/** The kinds of request, in the words of the emails (olived-backend enquiry-details.ts). */
const INTERESTS: Record<string, string> = {
  bulk: "Bulk olive oil", packaged: "ORZETA wholesale", privateLabel: "Private label", distributor: "Distribution", sample: "Sample", general: "General question",
  tender: "Tender", call: "Call", meeting: "Trade fair meeting", harvestReport: "Harvest report", newsletter: "Newsletter",
};
const PILL: Record<EnquiryStatus, string> = { NEW: "", ANSWERED: "admin-pill-good", WON: "admin-pill-good", LOST: "admin-pill-bad" };
const STATUS = Object.fromEntries(ENQUIRY_STATUSES) as Record<EnquiryStatus, string>;
const interestText = (value: unknown) => (Array.isArray(value) ? value.map((v) => INTERESTS[String(v)] ?? String(v)).join(", ") : "");

/** A reference typed or pasted in the search; the same rule as readReference in olived-backend mailer.ts. */
const REFERENCE = /\bOLV[\s-]*\d{6}[\s-]*[0-9a-f]{6}\b/i;

const DAY = 86_400_000;
/** Days a new request has waited for an answer, from the first full day on; the same rule as olived-backend modules/enquiries/waiting.ts. */
function waitingDays(e: Enquiry) {
  if (e.status !== "NEW" || ["harvest", "newsletter", "team"].includes(e.source)) return 0;
  const days = Math.floor((Date.now() - new Date(e.receivedAt).getTime()) / DAY);
  return days >= 1 ? days : 0;
}

/** A page of the website, as the team says it. */
const pageName = (path: string) => (path === "/" ? "Home page" : path);
/** The number for a WhatsApp link: only when it has its country code. */
const whatsapp = (phone: string) => (/^\s*(\+|00)/.test(phone) ? phone.replace(/\D/g, "").replace(/^00/, "") : "");

/** Every request from the website in one list: the ones to answer first, then answered, won and not won; the newest on top. */
export async function AdminEnquiries({ query }: { query: Query }) {
  const interest = typeof query.interest === "string" && query.interest in INTERESTS ? query.interest : "";
  const search = typeof query.q === "string" ? query.q.trim().slice(0, 160) : "";
  // A reference names one request, whatever its status: the API looks at all of them.
  const byReference = REFERENCE.test(search);
  const state = byReference ? "all" : (STATES.find(([id]) => id === query.state)?.[0] ?? "open");
  const filter = (next: { state?: string; q?: string }) => {
    const params = new URLSearchParams();
    if ((next.state ?? state) !== "open") params.set("state", next.state ?? state);
    if (interest) params.set("interest", interest);
    if (next.q ?? search) params.set("q", next.q ?? search);
    return params;
  };
  const link = (next: { state?: string; q?: string }) => {
    const params = filter(next).toString();
    return `?tab=enquiries${params ? `&${params}` : ""}`;
  };
  const [result, viewOf] = await Promise.all([
    apiGet<EnquiryPage>(`/admin/enquiries?take=${shownCount(query, "enquiries", 20)}&${filter({})}`).catch(() => null),
    requestViews("en"),
  ]);

  if (!result) {
    return (
      <p className="admin-alert" role="status">
        ⚠ The enquiries could not be loaded. If this is a new installation, run <code>npm run db:deploy</code> in olived-backend
        to create their table. Until then, new enquiries are still emailed and kept in the backend&apos;s data folder.
      </p>
    );
  }
  const count = (status: EnquiryStatus | "waiting" | null) => (status === "waiting" ? result.waiting : status ? result.byStatus[status] : Object.values(result.byStatus).reduce((a, b) => a + b, 0));
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap gap-1.5" aria-label="Enquiry status">
          {STATES.map(([id, label, status]) => (
            <Link key={id} href={link({ state: id })} scroll={false} className="admin-chip" data-tone={id === "waiting" && result.waiting > 0 ? "late" : undefined} aria-current={state === id ? "true" : undefined}>
              {label} <span>{number(count(status))}</span>
            </Link>
          ))}
        </nav>
        {/* A file from the API, not a page: a plain link. */}
        <a className="btn btn-outline min-h-10" href={`/api/studio/admin/enquiries/export?${filter({ state })}`} download>Download for Excel</a>
      </div>
      <form className="admin-filter-row" role="search">
        <input type="hidden" name="tab" value="enquiries" />
        {state !== "open" && <input type="hidden" name="state" value={state} />}
        <select className="input min-h-10 w-auto" name="interest" defaultValue={interest} aria-label="Kind of request">
          <option value="">Every kind of request</option>
          {Object.entries(INTERESTS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <input className="input min-h-10 max-w-sm" type="search" name="q" defaultValue={search} placeholder="Reference, name, company, email or country" aria-label="Search enquiries" />
        <button type="submit" className="btn min-h-10">Search</button>
        {(search || interest) && <Link href={`?tab=enquiries${state === "open" ? "" : `&state=${state}`}`} className="btn btn-outline min-h-10">Clear</Link>}
      </form>
      {result.enquiries.length === 0 ? (
        <p className="admin-ok">{state === "waiting" && !search && !interest ? "✓ No request has waited more than 1 day." : state === "open" && !search && !interest ? "✓ Every enquiry has been answered." : "No enquiries found."}</p>
      ) : (
        <ul className="grid gap-2" id="enquiries">
          {result.enquiries.map((enquiry) => {
            const interests = interestText(enquiry.interests);
            const waited = waitingDays(enquiry);
            const view = viewOf(enquiry);
            const [firstLine, ...moreLines] = view.order?.rows ?? [];
            const wanted = firstLine ? `${firstLine.filter((part) => part !== "–").join(" · ")}${moreLines.length ? ` + ${moreLines.length} more` : ""}` : enquiry.volume;
            const origin: [string, string][] = [["Sent from", pageName(enquiry.page)], ["First page", pageName(enquiry.landing)], ["Came from", enquiry.referrer]];
            const subject = encodeURIComponent(`OLIVED · ${interests || "Your request"} · ${enquiry.reference}`);
            const chat = whatsapp(enquiry.phone);
            return (
              <li key={enquiry.id}>
                <details className="admin-org" data-late={waited > 0 || undefined} open={byReference}>
                  <summary>
                    <span className="grid min-w-0">
                      <span className="truncate font-semibold">{enquiry.fullName} <span className="font-normal text-mid">· {enquiry.company}</span></span>
                      <span className="text-xs text-mid">{dateTime(enquiry.receivedAt)} · {enquiry.country}{interests ? ` · ${interests}` : ""}</span>
                      {wanted && <span className="admin-wanted">{wanted}</span>}
                    </span>
                    <span className="admin-org-counts">
                      {waited > 0 && <span className="admin-pill admin-pill-late">No answer for {waited} {waited === 1 ? "day" : "days"}</span>}
                      {enquiry.note && <span title={enquiry.note}>✎ Note</span>}
                      {!enquiry.mailed && <span className="admin-pill admin-pill-bad" title="The notification email to the team was not sent">Not emailed</span>}
                      <span className={`admin-pill ${PILL[enquiry.status]}`}>{enquiry.status === "WON" ? "★ " : ""}{STATUS[enquiry.status]}</span>
                    </span>
                  </summary>
                  <div className="admin-enquiry">
                    <div className="wk-request-main">
                      {interests && <h3 className="wk-request-name">{interests}</h3>}
                      <RequestAnswers view={view} words={enquiry.words} wordsTitle="Message from the buyer" orderTitle="What they ask for" />
                      {enquiry.hasArtwork && <a className="btn btn-outline min-h-10 justify-self-start" href={`/api/studio/admin/enquiries/${enquiry.id}/artwork`}>{enquiry.source === "tender" ? "Download the specification" : "Download the attached artwork"}</a>}
                      <dl className="admin-origin">
                        {origin.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                        {enquiry.handledAt && <div><dt>First answered</dt><dd>{dateTime(enquiry.handledAt)}</dd></div>}
                      </dl>
                      {(enquiry.replies ?? []).map((r) => (
                        <article key={r.id} className="admin-sent">
                          <p><strong>{r.subject}</strong><span>Sent {dateTime(r.sentAt)} by {r.author}</span></p>
                          <div>{r.text}</div>
                          {r.files.length > 0 && <ul aria-label="Files sent">{r.files.map((f) => <li key={f.name}>{f.name}</li>)}</ul>}
                        </article>
                      ))}
                      <AdminReply id={enquiry.id} reference={enquiry.reference} name={enquiry.fullName} email={enquiry.email} about={enquiry.facts.find((f) => f.key === "subject")?.value || interests} />
                    </div>
                    <section className="wk-ref" aria-label="Contact">
                      <div className="admin-ref">
                        <span className="wk-ref-code wk-code">{enquiry.reference}</span>
                        <CopyButton text={enquiry.reference} copy="Copy" copied="Copied" className="wk-ref-copy" />
                      </div>
                      <dl className="admin-contact">
                        <div><dt>Name</dt><dd>{enquiry.fullName}</dd></div>
                        <div><dt>Company</dt><dd>{enquiry.company}</dd></div>
                        <div><dt>Country</dt><dd>{enquiry.country}</dd></div>
                        <div><dt>Email</dt><dd><a href={`mailto:${enquiry.email}?subject=${subject}`}>{enquiry.email}</a></dd></div>
                        {enquiry.phone && <div><dt>Phone</dt><dd><a href={`tel:${enquiry.phone.replace(/[^\d+]/g, "")}`}>{enquiry.phone}</a></dd></div>}
                      </dl>
                      <p className="admin-reply">
                        <a className="btn min-h-10 px-4" href={`#reply-${enquiry.id}`}>Reply by email</a>
                        {chat && <a className="btn btn-outline min-h-10 px-4" href={`https://wa.me/${chat}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
                      </p>
                    </section>
                    <AdminEnquiryAction id={enquiry.id} status={enquiry.status} note={enquiry.note ?? ""} />
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
      <ShowMore query={query} param="enquiries" shown={result.enquiries.length} total={result.total} anchor="enquiries" />
    </div>
  );
}
