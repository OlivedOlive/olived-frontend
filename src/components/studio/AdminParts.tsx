import Link from "next/link";

/** The small building blocks of the admin dashboard. */
export const number = (value: number) => value.toLocaleString("en-GB");
export const dateTime = (value: string) => new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function Box({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`admin-box ${className}`}>
      <h2 className="admin-box-title">{title}</h2>
      {children}
    </div>
  );
}

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="admin-stat">
      <span className="admin-stat-label">{label}</span>
      <span className="admin-stat-value">{value}</span>
      {note && <span className="admin-stat-note">{note}</span>}
    </div>
  );
}

/** One measure as horizontal bars: label, bar, value. The bar length carries the number. */
export function Bars({ rows, label }: { rows: { label: string; value: number; href?: string }[]; label: string }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  if (rows.length === 0) return <p className="text-sm text-mid">Nothing yet.</p>;
  return (
    <figure className="admin-bars" aria-label={label}>
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>{rows.map((row) => <tr key={row.label}><th>{row.label}</th><td>{row.value}</td></tr>)}</tbody>
      </table>
      {rows.map((row) => {
        const content = (
          <>
            <span className="admin-bar-label">{row.label}</span>
            <span className="admin-bar-track">
              <span className="admin-bar-fill" style={{ width: `${(row.value / max) * 100}%` }} />
            </span>
            <span className="admin-bar-value">{number(row.value)}</span>
          </>
        );
        return row.href
          ? <Link key={row.label} href={row.href} scroll={false} className="admin-bar" title={`${row.label}: ${row.value}`} aria-hidden="true">{content}</Link>
          : <div key={row.label} className="admin-bar" title={`${row.label}: ${row.value}`} aria-hidden="true">{content}</div>;
      })}
    </figure>
  );
}
