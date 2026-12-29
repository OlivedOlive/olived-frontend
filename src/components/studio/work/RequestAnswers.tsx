import type { RequestView } from "@/lib/studio/request-view";

/** What a request asks for: the lines of the order as a table, the other answers, and the buyer's own words. */
export function RequestAnswers({ view, words, wordsTitle, orderTitle }: { view: RequestView; words: string; wordsTitle: string; orderTitle?: string }) {
  // Samples of bulk oil have no format and no size: a column with nothing in it is left out.
  const rows = view.order?.rows ?? [];
  const shown = [1, 2].map((column) => rows.some((row) => row[column] !== "–"));
  return (
    <>
      {view.order && (
        <section>
          <h4 className="wk-label">{orderTitle ?? view.order.title}</h4>
          <table className="wk-items">
            <thead><tr>{view.order.head.filter((_, i) => shown[i - 1] ?? true).map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>
              {view.order.rows.map(([product, format, size, quantity], i) => (
                <tr key={i}>
                  <th scope="row">{product}</th>
                  {shown[0] && <td>{format}</td>}
                  {shown[1] && <td><bdi dir={/^\d/.test(size) ? "ltr" : undefined}>{size}</bdi></td>}
                  <td>{quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {view.order.total && <p className="wk-items-total">{view.order.total}</p>}
        </section>
      )}
      {view.facts.length > 0 && (
        <dl className="wk-order-facts">
          {view.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd><bdi>{f.value}</bdi></dd></div>)}
        </dl>
      )}
      {words && (
        <section>
          <h4 className="wk-label">{wordsTitle}</h4>
          <p className="wk-words" dir="auto">{words}</p>
        </section>
      )}
    </>
  );
}
