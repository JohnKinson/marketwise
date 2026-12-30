"use client";
import { useState } from "react";
import type { Lesson } from "../lib/topics";
const pounds = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
function costs(title: string, i: number) {
  switch (title) {
    case "Landlord insurance": {
      const rent = [1000, 3000, 6000][i];
      return [220 + rent, 340 + Math.max(0, rent - 4000)];
    }
    case "Car insurance": {
      const repair = [0, 400, 1500][i];
      return [480 + Math.min(550, repair), 620 + Math.min(200, repair)];
    }
    case "Travel insurance":
      return [32 * [1, 2, 4][i], 85];
    case "Energy": {
      const k = [1000, 2700, 5000][i];
      return [(365 * 30 + 27 * k) / 100, (365 * 60 + 23 * k) / 100];
    }
    case "Broadband":
      return [28 * 24 + 49, 29 * 24 + i * 3 * 12];
    case "Mortgages":
      return [0.04 / 12, 0.05 / 12].map(
        (rate) => (180000 * rate) / (1 - (1 + rate) ** (-12 * [15, 25, 35][i])),
      );
    default:
      throw Error("Missing example");
  }
}
export default function Explorer({ lesson: l }: { lesson: Lesson }) {
  const [i, pick] = useState(1);
  const values = costs(l.title, i);
  return (
    <section className="explore">
      <label>
        {l.question}
        <select value={i} onChange={(e) => pick(+e.target.value)}>
          {l.choices.map((c, index) => (
            <option key={c} value={index}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <div aria-live="polite">
        <p>{l.unit}</p>
        {values.map((n, j) => (
          <div className="cost" key={j}>
            <strong>{l.names[j]}</strong>
            <b>{pounds.format(n)}</b>
            <small>{l.terms[j]}</small>
            <div style={{ width: (n / Math.max(...values)) * 100 + "%" }} />
          </div>
        ))}
        <p>
          Difference{" "}
          <strong>{pounds.format(Math.abs(values[0] - values[1]))}</strong>
        </p>
      </div>
      <details>
        <summary>How we calculated this</summary>
        <p>{l.method}</p>
      </details>
    </section>
  );
}
