import good from "./good-energy.json";
import type { Tariff } from "./energy";
import snapshot from "./octopus.json";
export const regions = {
  A: "Eastern",
  B: "East Midlands",
  C: "London",
  D: "Merseyside & North Wales",
  E: "West Midlands",
  F: "North Eastern",
  G: "North Western",
  H: "Southern",
  J: "South Eastern",
  K: "South Wales",
  L: "South Western",
  M: "Yorkshire",
  N: "Southern Scotland",
  P: "Northern Scotland",
};
export type Region = keyof typeof regions;
export const api = "https://api.octopus.energy/v1/products/";
export const rates = snapshot;
type Charge = {
  standard_unit_rate_inc_vat: number;
  standing_charge_inc_vat: number;
  exit_fees_inc_vat: number;
};
type Product = {
  code: string;
  full_name: string;
  tariffs_active_at: string;
  available_from: string;
  available_to: string | null;
  is_restricted: boolean;
  single_register_electricity_tariffs: Record<string, Record<string, Charge>>;
  single_register_gas_tariffs: Record<string, Record<string, Charge>>;
};
function active(p: Product) {
  return (
    !p.is_restricted &&
    Date.parse(p.available_from) <= Date.now() &&
    (!p.available_to || Date.parse(p.available_to) > Date.now())
  );
}
export async function refreshRates() {
  const signal = AbortSignal.timeout(12000);
  async function get(path: string) {
    const r = await fetch(api + path, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      signal,
    });
    if (!r.ok) throw Error();
    return r.json();
  }
  const list: Product[] = (await get("")).results;
  const fixed = list
    .filter((p) => /^OE-FIX-12M-\d\d-\d\d-\d\d$/.test(p.code) && active(p))
    .sort(
      (a, b) => Date.parse(b.available_from) - Date.parse(a.available_from),
    )[0];
  if (!fixed) throw Error();
  return Promise.all(
    [snapshot[0].code, fixed.code].map(async (code, i) => {
      const product: Product = await get(code + "/");
      if (
        !active(product) ||
        product.code !== code ||
        !(
          Math.abs(Date.now() - Date.parse(product.tariffs_active_at)) <
          36 * 3600000
        )
      )
        throw Error();
      function parse(entries: Product["single_register_gas_tariffs"]) {
        const result = {} as (typeof snapshot)[number]["gas"];
        for (const region of Object.keys(regions) as Region[]) {
          const charge =
            entries["_" + region][i ? "direct_debit_monthly" : "varying"];
          const row = [
            charge.standard_unit_rate_inc_vat,
            charge.standing_charge_inc_vat,
            charge.exit_fees_inc_vat,
          ];
          if (!row.every((n) => Number.isFinite(n) && n >= 0)) throw Error();
          result[region] = row;
        }
        return result;
      }
      return {
        name: product.full_name,
        code,
        date: product.tariffs_active_at.slice(0, 10),
        electricity: parse(product.single_register_electricity_tariffs),
        gas: parse(product.single_register_gas_tariffs),
      };
    }),
  );
}
export const ofcom =
  "https://www.ofcom.org.uk/phones-and-broadband/saving-money/social-tariffs";
type Plan = [string, number, string, string];
export const plans: Record<string, Plan[]> = {
  Broadband: [
    [
      "Virgin Media Essential Broadband",
      12.5,
      "54 Mbps",
      "https://www.virginmedia.com/help/register-for-essential-broadband",
    ],
    [
      "Vodafone Fibre 2 Essentials",
      20,
      "80 Mbps",
      "https://www.vodafone.co.uk/broadband/essentials-broadband",
    ],
    [
      "BT Home Essentials Unlimited",
      22,
      "36 Mbps",
      "https://www.bt.com/broadband/home-essentials",
    ],
    [
      "BT Home Essentials Unlimited",
      25,
      "67 Mbps",
      "https://www.bt.com/broadband/home-essentials",
    ],
  ],
  Phones: [
    [
      "O2 Essential Plan",
      10,
      "5G where available",
      "https://www.o2.co.uk/essential-plan",
    ],
    ["VOXI For Now", 10, "5G where available", "https://voxi.co.uk/for-now"],
    [
      "SMARTY Social Tariff",
      12,
      "5G where available",
      "https://smarty.co.uk/social-tariff",
    ],
  ],
  TV: [
    [
      "Apple TV",
      9.99,
      "Streaming only, regular price after trial",
      "https://www.apple.com/uk/apple-tv/",
    ],
    [
      "Apple One Individual",
      18.95,
      "Includes Apple TV, Music, Arcade and iCloud+",
      "https://www.apple.com/uk/apple-one/",
    ],
  ],
};

export const goodSource =
  "https://www.goodenergy.co.uk/wp-content/uploads/2026/12/FIX_18M_JAN27_TIL.pdf";
export function regionalTariffs(
  region: Region,
  data: typeof rates,
  custom: boolean,
  entered: string[],
  dual: boolean,
) {
  const [e, es, g, gs] = good[region];
  const offers = data.map((d): Tariff => ({
    kind: d.code.startsWith("VAR") ? "variable" : "fixed",
    name: d.name,
    short: d.code.startsWith("VAR") ? "Flexible Octopus" : "Octopus 12M Fixed",
    code: d.code,
    source: api + d.code + "/",
    date: d.date,
    terms: d.code.startsWith("VAR") ? "Variable rate" : "Monthly Direct Debit",
    electric: d.electricity[region],
    gas: d.gas[region],
  }));
  offers.push({
    code: "good",
    kind: "fixed",
    name: "Good Energy 18m Fix Jan27",
    short: "Good Energy 18M Fixed",
    date: "2026-12-22",
    source: goodSource,
    terms:
      "Direct Debit. Smart meter required within six months. Electricity exit fee is £71.43 before 1 April 2027, £75 thereafter.",
    electric: [e, es],
    gas: [g, gs, 7500],
  });
  const ready =
    entered.length >= (dual ? 4 : 2) &&
    entered
      .slice(0, dual ? 4 : 2)
      .every((v) => /^\d{1,4}(\.\d{1,5})?$/.test(v));
  if (custom && ready)
    offers.push({
      code: "custom",
      kind: "custom",
      name: "Your other tariff",
      short: "Your other tariff",
      date: "",
      source: "",
      terms: "Rates you entered. Check your own exit fees.",
      electric: entered.slice(0, 2).map(Number),
      gas: entered.slice(2).map(Number),
    });
  return { tariffs: offers, ready };
}
