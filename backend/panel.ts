// Server-side adapter boundary. No credentials or live endpoints in the demo.
import type { ComparisonRequest, Quote } from "../lib/domain";
export type Offer = {
  reference: string;
  expires: string;
  documents: string[];
  quote: Quote;
};
export type Adapter = {
  name: string;
  request: (r: ComparisonRequest, signal: AbortSignal) => Promise<Offer[]>;
};
const valid = (n: number) => Number.isFinite(n) && n >= 0;
export async function panel(
  adapters: Adapter[],
  request: ComparisonRequest,
  timeout = 5000,
) {
  return Promise.all(
    adapters.map(async (adapter) => {
      const controller = new AbortController();
      const provider = adapter.name;
      const timer = setTimeout(() => controller.abort(), timeout);
      try {
        const offers = await Promise.race([
          adapter.request(request, controller.signal),
          new Promise<never>((_, reject) =>
            controller.signal.addEventListener("abort", () => reject(Error()), {
              once: true,
            }),
          ),
        ]);
        if (
          !Array.isArray(offers) ||
          offers.some(
            ({ reference, expires, documents, quote: q }) =>
              !reference ||
              !(Date.parse(expires) > Date.now()) ||
              !Array.isArray(documents) ||
              !documents.length ||
              documents.some((d) => new URL(d).protocol !== "https:") ||
              !q.provider.name ||
              !q.plan ||
              !q.exclusion ||
              typeof q.synthetic !== "boolean" ||
              ![
                q.annual,
                q.monthly,
                q.limits.buildings,
                q.limits.contents,
                q.limits.excess,
              ].every(valid),
          )
        )
          return { provider, status: "invalid" as const, offers: [] };
        return {
          provider,
          status: offers.length ? ("quoted" as const) : ("declined" as const),
          offers,
        };
      } catch {
        return {
          provider,
          status: controller.signal.aborted
            ? ("timeout" as const)
            : ("unavailable" as const),
          offers: [],
        };
      } finally {
        clearTimeout(timer);
      }
    }),
  );
}
