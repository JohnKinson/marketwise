export const privacy =
  "On GitHub Pages, Country.is receives your IP address to suggest a country unless you have saved a preference. Cloudflare hosting uses its own country detection. No form answers go to the lookup. Change country on the homepage to remember your choice in this browser.";
export const preference = "marketwise:country";
export async function detect(signal: AbortSignal) {
  const saved = localStorage.getItem(preference);
  if (saved === "US" || saved === "UK") return saved;
  const pages = location.hostname.endsWith(".github.io");
  const response = await fetch(
    pages ? "https://api.country.is/" : "/cdn-cgi/trace",
    {
      signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    },
  );
  if (!response.ok) return "UK";
  const country = pages
    ? (await response.json()).country
    : (await response.text()).match(/^loc=(\w+)/m)?.[1];
  return country === "US" ? "US" : "UK";
}
export function regional(us: boolean) {
  const symbol = us ? "$" : "£";
  const text = (s: string) =>
    us
      ? s
          .replaceAll("£", "$")
          .replace(/(\d+)p per/g, "$1¢ per")
          .replaceAll("excesses", "deductibles")
          .replaceAll("excess", "deductible")
          .replaceAll("Excess", "Deductible")
          .replaceAll(
            "Buildings and contents",
            "Dwelling and personal property",
          )
          .replaceAll("Buildings only", "Dwelling only")
          .replaceAll("Contents only", "Personal property only")
          .replaceAll("Type of cover", "Coverage type")
          .replaceAll("Flat", "Apartment")
          .replaceAll("Semi-detached", "Attached house")
          .replaceAll("Terraced", "Townhouse")
      : s;
  return {
    symbol,
    text,
    money: (n: number) => symbol + n.toLocaleString(us ? "en-US" : "en-GB"),
    fee: us ? "deductible" : "excess",
  };
}
export function validPlace(value: string, us: boolean) {
  const s = value.trim();
  return (
    /^[\p{L}][\p{L}\p{M} .’',()-]*$/u.test(s) ||
    (us
      ? /^\d{5}(-\d{4})?$/
      : /^(?:[a-z]{1,2}\d[\da-z]?|GIR)\s?\d[a-z]{2}$/i
    ).test(s)
  );
}
