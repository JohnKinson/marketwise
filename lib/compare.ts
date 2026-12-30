import { regional } from "../lib/market";
import type { Quote, ComparisonRequest } from "./domain";
export function gaps(q: Quote, r: ComparisonRequest) {
  const l = q.limits;
  const { money: pounds, text } = regional(r.market === "US");
  return [
    l.buildings < (r.buildings || 0) &&
      `Buildings cover is ${pounds((r.buildings || 0) - l.buildings)} below your ${pounds(r.buildings || 0)} target`,
    l.contents < (r.contents || 0) &&
      `Contents cover is ${pounds((r.contents || 0) - l.contents)} below your ${pounds(r.contents || 0)} target`,
    l.excess > r.excess &&
      `${text("Excess")} is ${pounds(l.excess - r.excess)} above your ${pounds(r.excess)} preference`,
  ].filter(Boolean);
}
export function compare(
  quotes: Quote[],
  r: ComparisonRequest,
  key: "annual" | "buildings" | "contents" | "excess",
  match: boolean,
  damage: boolean,
) {
  return quotes
    .filter(
      (q) =>
        (!match || !gaps(q, r).length) &&
        (!damage || q.benefit.includes("Accidental damage")),
    )
    .sort((a, b) =>
      key === "annual"
        ? a.annual - b.annual
        : key === "excess"
          ? a.limits.excess - b.limits.excess
          : b.limits[key] - a.limits[key],
    );
}
