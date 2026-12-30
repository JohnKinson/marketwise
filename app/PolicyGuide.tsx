import { regional } from "../lib/market";
import { useState } from "react";
import type { ComparisonRequest, Quote } from "../lib/domain";
import { gaps } from "../lib/compare";

export function Summary({ q, r }: { q: Quote; r: ComparisonRequest }) {
  const { money: gbp, symbol } = regional(r.market === "US");
  const issues = gaps(q, r);
  return (
    <div className={issues.length ? "fit warn" : "fit"}>
      <strong>
        {issues.length
          ? "Check these differences"
          : "Meets your selected limits"}
      </strong>
      <p>
        {q.provider.name} includes {q.benefit.toLowerCase()}. {q.optional} costs
        extra. The example excludes {q.exclusion.toLowerCase()}.
      </p>
      {issues.length > 0 && (
        <ul>
          {issues.map((issue) => (
            <li key={String(issue)}>{issue}</li>
          ))}
        </ul>
      )}
      <p>
        For a covered {symbol}900 repair, you’d pay {gbp(q.limits.excess)} and
        the insurer would pay {gbp(900 - q.limits.excess)}, assuming no other
        limits apply.
      </p>
    </div>
  );
}
export function Difference({
  items,
  request,
}: {
  items: Quote[];
  request: ComparisonRequest;
}) {
  const { money: gbp, fee } = regional(request.market === "US");
  const [amount, set] = useState(900);
  const [cheap, other] = [...items].sort((a, b) => a.annual - b.annual);
  const cost = (q: Quote) => q.annual + Math.min(q.limits.excess, amount);
  const delta = cost(other) - cost(cheap);
  return (
    <div className="fit">
      <h3>What changes if you claim?</h3>
      <p>
        {cheap.provider.name} costs {gbp(other.annual - cheap.annual)} less a
        year. Its {fee} is {gbp(cheap.limits.excess)}, compared with{" "}
        {gbp(other.limits.excess)} for {other.provider.name}.
      </p>
      <label>
        Example repair bill
        <select value={amount} onChange={(e) => set(Number(e.target.value))}>
          {[0, 150, 300, 900, 2000].map((v) => (
            <option key={v} value={v}>
              {v ? gbp(v) : "No claim"}
            </option>
          ))}
        </select>
      </label>
      <div aria-live="polite">
        {items.map((q) => (
          <p key={q.plan}>
            <b>
              {q.provider.name} · {gbp(cost(q))}
            </b>{" "}
            total for the year
            <br />
            {gaps(q, request).join(". ") ||
              `Meets the selected cover and ${fee} targets.`}
          </p>
        ))}
        <strong>
          {delta === 0
            ? "Both totals are equal."
            : (delta > 0 ? cheap : other).provider.name +
              " costs " +
              gbp(Math.abs(delta)) +
              " less in this scenario."}
        </strong>
      </div>
      <p>
        We add the premium to your share of one covered repair, capped at the
        {fee}. This assumes both policies cover the repair in full after the
        {fee}. Exclusions, extras and future renewal prices can change the
        outcome.
      </p>
      <button onClick={() => window.print()}>
        Print or save this comparison as PDF
      </button>
    </div>
  );
}
export function Reminder() {
  const [day, set] = useState("");
  function download() {
    const file = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Marketwise Compare//Review//EN",
      "BEGIN:VEVENT",
      "UID:" + crypto.randomUUID() + "@marketwisecompare",
      "DTSTAMP:" +
        new Date()
          .toISOString()
          .replace(/[-:]/g, "")
          .replace(/\.\d+Z/, "Z"),
      "DTSTART;VALUE=DATE:" + day.replaceAll("-", ""),
      "SUMMARY:Review home insurance renewal",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
    a.download = "review-home-insurance.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  return (
    <details>
      <summary>Add a renewal review to your calendar</summary>
      <p>
        Choose the day to review your cover. Import the downloaded event and set
        any alerts in your calendar. We don’t store this date or send reminders.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          download();
        }}
      >
        <label>
          Review date
          <input
            type="date"
            required
            value={day}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button>Download calendar event</button>
      </form>
    </details>
  );
}
