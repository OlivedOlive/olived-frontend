import Link from "next/link";
import { AdminEnquiryAction } from "@/components/studio/AdminEnquiryAction";
import { dateTime, number } from "@/components/studio/AdminParts";
import { ShowMore, shownCount } from "@/components/studio/ShowMore";
import { apiGet } from "@/lib/studio/api";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/studio/enquiry-status";

/** A message sent from the website's forms. */
type Enquiry = {
  id: string; reference: string; source: string; fullName: string; company: string; email: string; phone: string; country: string;
  interests: unknown; volume: string; oilCategory: string; organicPreference: string; format: string; targetSpec: string;
  message: string; hasArtwork: boolean; mailed: boolean; handledAt: string | null; receivedAt: string;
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
/** Days a new request has waited for an answer, from the second day on; the same rule as olived-backend modules/enquiries/waiting.ts. */
function waitingDays(e: Enquiry) {
  if (e.status !== "NEW" || ["harvest", "newsletter", "team"].includes(e.source)) return 0;
  const days = Math.floor((Date.now() - new Date(e.receivedAt).getTime()) / DAY);
  return days >= 2 ? days : 0;
}

/** Every request from the website in one list: the ones to answer first, the oldest on top, then answered, won and not won. */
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
  const result = await apiGet<EnquiryPage>(`/admin/enquiries?take=${shownCount(query, "enquiries", 20)}&${filter({})}`).catch(() => null);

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
            <Link key={id} href={link({ state: id })} scroll={false} className="admin-chip" data-tone={id === "waiting" && result.waiting > 0 ? "changes" : undefined} aria-current={state === id ? "true" : undefined}>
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
        <p className="admin-ok">{state === "waiting" && !search && !interest ? "✓ No request has waited more than 2 days." : state === "open" && !search && !interest ? "✓ Every enquiry has been answered." : "No enquiries found."}</p>
      ) : (
        <ul className="grid gap-2" id="enquiries">
          {result.enquiries.map((enquiry) => {
            const interests = interestText(enquiry.interests);
            const waited = waitingDays(enquiry);
            const facts: [string, string][] = [
              ["Reference", enquiry.reference], ["Request", interests], ["Volume", enquiry.volume], ["Oil", enquiry.oilCategory], ["Organic", enquiry.organicPreference],
              ["Format", enquiry.format], ["Target specification", enquiry.targetSpec], ["Phone", enquiry.phone],
              ["Sent from", enquiry.page], ["First page", enquiry.landing], ["Came from", enquiry.referrer],
            ];
            return (
              <li key={enquiry.id}>
                <details className="admin-org" open={byReference}>
                  <summary>
                    <span className="grid min-w-0">
                      <span className="truncate font-semibold">{enquiry.fullName} <span className="font-normal text-mid">· {enquiry.company}</span></span>
                      <span className="text-xs text-mid">{dateTime(enquiry.receivedAt)} · {enquiry.country}{interests ? ` · ${interests}` : ""}</span>
                    </span>
                    <span className="admin-org-counts">
                      {waited > 0 && <span className="admin-pill admin-pill-bad">No answer for {waited} days</span>}
                      {enquiry.note && <span title={enquiry.note}>✎ Note</span>}
                      {!enquiry.mailed && <span className="admin-pill admin-pill-bad" title="The notification email to the team was not sent">Not emailed</span>}
                      <span className={`admin-pill ${PILL[enquiry.status]}`}>{enquiry.status === "WON" ? "★ " : ""}{STATUS[enquiry.status]}</span>
                    </span>
                  </summary>
                  <div className="admin-enquiry">
                    <div className="grid content-start gap-3">
                      <p className="text-sm"><a className="underline" href={`mailto:${enquiry.email}`}>{enquiry.email}</a></p>
                      <dl className="admin-facts">
                        {facts.filter(([, value]) => value).map(([label, value]) => (
                          <span key={label} className="contents"><dt>{label}</dt><dd>{value}</dd></span>
                        ))}
                      </dl>
                      {enquiry.message && <p className="whitespace-pre-line rounded-lg bg-sand p-3 text-sm">{enquiry.message}</p>}
                      {enquiry.hasArtwork && <p className="text-sm"><a className="underline" href={`/api/studio/admin/enquiries/${enquiry.id}/artwork`}>{enquiry.source === "tender" ? "Download the specification" : "Download the attached artwork"}</a></p>}
                      {enquiry.handledAt && <p className="text-xs text-mid">First answered {dateTime(enquiry.handledAt)}.</p>}
                    </div>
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
