"use client";
import Bills from "./Bills";
import { detect, regional } from "../lib/market";
import { useEffect, useState } from "react";
import type { Lesson } from "../lib/topics";
function costs(title: string, i: number) {
  switch (title) {
    case "Car insurance": {
      const repair = [0, 400, 1500][i];
      return [480 + Math.min(550, repair), 620 + Math.min(200, repair)];
    }
    case "Energy": {
      const k = [1000, 2700, 5000][i];
      return [(365 * 30 + 27 * k) / 100, (365 * 60 + 23 * k) / 100];
    }
    case "Broadband":
      return [28 * 24 + 49, 29 * 24 + i * 3 * 12];
    case "TV":
      return [120 + 18 * [0, 6, 12][i], 288];
    case "Phones":
      return [12 * (9 + Math.max(0, [5, 15, 30][i] - 10)), 216];
    default:
      throw Error("Missing example");
  }
}
export default function Explorer({ lesson: l }: { lesson: Lesson }) {
  const [us, setUS] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    const timer = setTimeout(() => c.abort(), 3000);
    detect(c.signal)
      .then((m) => setUS(m === "US"))
      .catch(() => {});
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, []);
  const { text } = regional(us);
  const pounds = new Intl.NumberFormat(us ? "en-US" : "en-GB", {
    style: "currency",
    currency: us ? "USD" : "GBP",
  });
  const [i, pick] = useState(1);
  const [examples, toggle] = useState(false);
  const bills = l.title === "Energy" || (!us && l.title !== "Car insurance");
  const values = costs(l.title, i);
  return (
    <>
      {bills && (
        <div className="switcher">
          <button aria-pressed={!examples} onClick={() => toggle(false)}>
            {l.title === "Energy" ? "GB tariffs" : "Compare bills"}
          </button>
          <button aria-pressed={examples} onClick={() => toggle(true)}>
            {us ? "US example" : "Try example"}
          </button>
        </div>
      )}
      {bills && !examples ? (
        <Bills title={l.title} />
      ) : (
        <>
          <p className="notice">
            Fictional examples only · No live offers or personal advice
          </p>
          <p>{text(l.intro)}</p>
          <section className="explore">
            <label>
              {l.question}
              <select value={i} onChange={(e) => pick(+e.target.value)}>
                {l.choices.map((c, index) => (
                  <option key={text(c)} value={index}>
                    {text(c)}
                  </option>
                ))}
              </select>
            </label>
            <div aria-live="polite">
              <p>{l.unit}</p>
              {values.map((n, j) => (
                <div className="cost" key={j}>
                  <strong>{text(l.names[j])}</strong>
                  <b>{pounds.format(n)}</b>
                  <small>{text(l.terms[j])}</small>
                  <div
                    style={{ width: (n / Math.max(...values)) * 100 + "%" }}
                  />
                </div>
              ))}
              <p>
                Difference{" "}
                <strong>
                  {pounds.format(Math.abs(values[0] - values[1]))}
                </strong>
              </p>
            </div>
            <details>
              <summary>How we calculated this</summary>
              <p>{text(l.method)}</p>
            </details>
          </section>
        </>
      )}
      <h2>Before you choose</h2>
      {l.checks.map(([q, a]) => (
        <div className="note" key={q}>
          <h3>{text(q)}</h3>
          <p>{text(a)}</p>
        </div>
      ))}
    </>
  );
}
