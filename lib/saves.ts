import type { ComparisonRequest } from "./domain";
export type Answers = Partial<Record<keyof ComparisonRequest, string>>;
export type Saved = { id: string; date: string; answers: Answers };
const key = "marketwise:home:v2";
export const configured =
  process.env.NEXT_PUBLIC_CLOUDFLARE_ACCOUNTS === "true";
export async function account() {
  if (!configured) return false;
  const response = await fetch("/api/session", {
    redirect: "manual",
    cache: "no-store",
  });
  if (response.type === "opaqueredirect" || response.status === 401)
    return false;
  if (!response.ok) throw Error();
  return (await response.json()) === true;
}
export async function authenticate(logout: boolean) {
  if (configured)
    location.assign(logout ? "/cdn-cgi/access/logout" : "/api/login");
}
export async function library(change?: Saved | string): Promise<Saved[]> {
  if (await account()) {
    const response = await fetch("/api/comparisons", {
      cache: "no-store",
      redirect: "error",
      ...(change
        ? {
            method: typeof change === "string" ? "DELETE" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(
              typeof change === "string" ? { id: change } : change,
            ),
          }
        : {}),
    });
    if (!response.ok) throw Error();
    return response.json();
  }
  let items: Saved[] = JSON.parse(localStorage.getItem(key) || "[]");
  if (!Array.isArray(items)) throw Error();
  if (change) {
    items =
      typeof change === "string"
        ? items.filter((item) => item.id !== change)
        : [change, ...items];
    localStorage.setItem(key, JSON.stringify(items));
  }
  return items;
}
