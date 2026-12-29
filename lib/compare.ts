import type { Quote, ComparisonRequest } from "./domain";
export function gaps(q: Quote, r: ComparisonRequest) {
  const l = q.limits;
  return [
    l.buildings < (r.buildings || 0) && "Buildings limit below target",
    l.contents < (r.contents || 0) && "Contents limit below target",
    l.excess > r.excess && "Excess above preference",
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
