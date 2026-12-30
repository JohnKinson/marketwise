import { regional } from "../lib/market";
import { Difference } from "./PolicyGuide";
import type { ComparisonRequest } from "../lib/domain";
import type { Quote } from "../lib/domain";
export default function Shortlist({
  items,
  outsideFilters,
  request,
  clear,
}: {
  items: Quote[];
  outsideFilters: string[];
  request: ComparisonRequest;
  clear: () => void;
}) {
  const { symbol, text } = regional(request.market === "US");
  const rows: [string, (q: Quote) => string][] = [
    ["Annual premium", (q) => symbol + q.annual],
    ["Monthly premium", (q) => symbol + q.monthly.toFixed(2)],
    ...(["buildings", "contents", "excess"] as const).map(
      (key): [string, (q: Quote) => string] => [
        key,
        (q) =>
          q.limits[key]
            ? symbol + q.limits[key].toLocaleString("en-GB")
            : "Excluded",
      ],
    ),
    ["Included", (q) => q.benefit],
    ["Extra", (q) => q.optional],
    ["Excluded", (q) => q.exclusion],
  ];
  return (
    <section className="short">
      <h2>Your shortlist</h2>
      {outsideFilters.length > 0 && (
        <p role="status" className="notice">
          Still on your shortlist but outside the current filters —{" "}
          {outsideFilters.join(", ")}.
        </p>
      )}
      {items.length === 1 ? (
        <p>
          {items[0].provider.name} selected. Pick one more below to compare.
        </p>
      ) : (
        <>
          <p>
            Annual price difference{" "}
            <strong>
              {symbol}
              {Math.abs(items[0].annual - items[1].annual)}
            </strong>
          </p>
          <Difference items={items} request={request} />
          <table>
            <thead>
              <tr>
                <th>Sample policy</th>
                {items.map((q) => (
                  <th key={q.plan}>{q.provider.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([key, value]) => (
                <tr key={key}>
                  <th scope="row">{text(key)}</th>
                  {items.map((q) => (
                    <td key={q.plan}>{value(q)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <button onClick={clear}>Clear shortlist</button>
    </section>
  );
}
