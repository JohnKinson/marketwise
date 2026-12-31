import { compareEnergy, type TariffFilter } from "../lib/energy";
import { useState } from "react";
import {
  goodSource,
  regionalTariffs,
  ofcom,
  plans,
  rates,
  refreshRates,
  regions,
  type Region,
} from "../lib/bills";
const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
const money = (n: number) => gbp.format(n);
function amount(s: string) {
  return /^\d{1,6}(\.\d{1,2})?$/.test(s) ? Math.round(Number(s) * 100) : null;
}
function difference(current: number, total: number) {
  const diff = current - total;
  return diff === 0
    ? "Same estimated cost"
    : money(Math.abs(diff) / 100) +
        (diff > 0 ? " less" : " more") +
        " over 12 months";
}
function Field({
  label,
  value,
  set,
  whole = false,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  whole?: boolean;
}) {
  const invalid =
    value !== "" && (whole ? !/^\d{1,6}$/.test(value) : amount(value) === null);
  return (
    <label>
      {label}
      <input
        autoComplete="off"
        inputMode={whole ? "numeric" : "decimal"}
        value={value}
        aria-invalid={invalid}
        onChange={(e) => set(e.target.value)}
      />
      {invalid && (
        <small role="alert">
          {whole
            ? "Enter whole kWh up to 999999."
            : "Enter a positive amount or zero, up to £999,999.99."}
        </small>
      )}
    </label>
  );
}
function Energy() {
  const [region, choose] = useState<Region>("C");
  const sizes = [
    ["1–2 people", 1500, 5700],
    ["3–4 people", 2500, 9500],
    ["5+ people", 3500, 13300],
  ] as const;
  const [size, pick] = useState(1);
  const [exact, mode] = useState(false);
  const [power, usage] = useState("");
  const [fuel, heat] = useState("");
  const electric = exact ? power : String(sizes[size][1]);
  const gas = exact ? fuel : String(sizes[size][2]);
  const [custom, add] = useState(false);
  const [entered, edit] = useState(["", "", "", ""]);
  const [annual, baseline] = useState("");
  const old = amount(annual);
  const [dual, both] = useState(false);
  const [data, update] = useState(rates);
  const [status, report] = useState("Published snapshot");
  const valid =
    region && /^\d{1,6}$/.test(electric) && (!dual || /^\d{1,6}$/.test(gas));
  const [filter, show] = useState<TariffFilter>("all");
  const { tariffs, ready } = regionalTariffs(
    region,
    data,
    custom,
    entered,
    dual,
  );
  const offers = compareEnergy(
    tariffs,
    valid
      ? { electricity: Number(electric), gas: dual ? Number(gas) : undefined }
      : null,
    filter,
  );
  async function load() {
    report("Checking…");
    try {
      update(await refreshRates());
      report("Rates retrieved from Octopus");
    } catch {
      report("Refresh unavailable. Showing the dated rates below.");
    }
  }
  return (
    <>
      <p>
        Compare single-rate electricity and optional gas. No kWh figures needed.
      </p>
      <div className="tariffFilters" role="group" aria-label="Filter tariffs">
        {(["all", "fixed", "variable", "free"] as const).map((key, i) => (
          <button
            key={key}
            aria-pressed={filter === key}
            onClick={() => show(key)}
          >
            {["All tariffs", "Fixed", "Variable", "No exit fee"][i]}
          </button>
        ))}
      </div>
      <section id="estimate" className="energySummary" aria-live="polite">
        <strong>
          {exact ? "Your usage" : "Estimate · " + sizes[size][0]} ·{" "}
          {regions[region]}
        </strong>
        {valid ? (
          <>
            <p>
              {Number(electric).toLocaleString("en-GB")} kWh electricity
              {dual &&
                " + " + Number(gas).toLocaleString("en-GB") + " kWh gas"}{" "}
              per year
            </p>
            {offers.map(
              (d) =>
                d.price && (
                  <div key={d.code}>
                    <span>{d.short}</span>
                    <b>
                      {money(d.price.annual / 1200)}/mo
                      <small>{money(d.price.annual / 100)}/year</small>
                    </b>
                  </div>
                ),
            )}
          </>
        ) : (
          <p>Enter annual usage for each selected fuel.</p>
        )}
        <small>
          Showing {offers.length} of {tariffs.length} tariffs. Lowest annual
          cost first. Selected tariffs only. Assumes unchanged prices for 12
          months. Check rate dates and exit fees below.
        </small>
      </section>
      <section className="bills">
        <h3>Adjust your estimate</h3>
        <label>
          Electricity supply region
          <select
            value={region}
            onChange={(ev) => choose(ev.target.value as Region)}
          >
            {Object.entries(regions)
              .sort((a, b) => a[1].localeCompare(b[1]))
              .map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
          </select>
        </label>
        <div className="switcher">
          <button aria-pressed={!exact} onClick={() => mode(false)}>
            Estimate for me
          </button>
          <button aria-pressed={exact} onClick={() => mode(true)}>
            I know my kWh
          </button>
        </div>
        {!exact && (
          <>
            <strong>How many people live at home?</strong>
            <div className="sizes">
              {sizes.map(([name], i) => (
                <button
                  key={name}
                  aria-pressed={size === i}
                  onClick={() => pick(i)}
                >
                  {name}
                </button>
              ))}
            </div>
          </>
        )}
        <label>
          <input
            type="checkbox"
            checked={dual}
            onChange={(ev) => {
              both(ev.target.checked);
              baseline("");
            }}
          />{" "}
          Include gas
        </label>
        {exact && (
          <>
            <Field
              whole
              label="Electricity per year (kWh)"
              value={electric}
              set={usage}
            />
            {dual && (
              <Field whole label="Gas per year (kWh)" value={gas} set={heat} />
            )}
            <small>Find annual usage on your energy statement.</small>
          </>
        )}
        {!exact && (
          <small>
            Rough guide for homes with gas heating. Electric heating, EVs and
            insulation can change your usage considerably.
          </small>
        )}
        <p>
          <a href="#estimate">View updated comparison ↑</a>
        </p>
      </section>
      {!exact && (
        <details>
          <summary>How we estimate usage</summary>
          <p>
            We start with the{" "}
            <a href={goodSource}>
              typical annual figures in Good Energy’s tariff sheet
            </a>{" "}
            of 2,500 kWh electricity and 9,500 kWh gas. We use those for 3–4
            people and adjust by 40% down or up for smaller or larger
            households. These are illustrative assumptions, not measured
            averages by household size.
          </p>
        </details>
      )}
      <section className="bills">
        <h3>Compare with your bill</h3>
        <label>
          <input
            type="checkbox"
            checked={custom}
            onChange={(ev) => add(ev.target.checked)}
          />{" "}
          Add another supplier’s rates
        </label>
        {custom && (
          <>
            {" "}
            {[
              "Electricity unit rate (p/kWh)",
              "Electricity standing charge (p/day)",
              "Gas unit rate (p/kWh)",
              "Gas standing charge (p/day)",
            ]
              .slice(0, dual ? 4 : 2)
              .map((name, i) => (
                <label key={name}>
                  {name}
                  <input
                    inputMode="decimal"
                    value={entered[i]}
                    onChange={(ev) =>
                      edit(
                        entered.map((v, j) => (j === i ? ev.target.value : v)),
                      )
                    }
                  />
                </label>
              ))}
            <p role="status">
              {ready
                ? filter === "all"
                  ? "Your other tariff is in the comparison."
                  : "Choose All tariffs to see your other tariff."
                : "Enter all rates in pence including VAT, up to five decimal places."}
            </p>
          </>
        )}
        <Field
          label={
            dual
              ? "Current annual electricity and gas cost (£, optional)"
              : "Current annual electricity cost (£, optional)"
          }
          value={annual}
          set={baseline}
        />
        <button
          className="cta"
          onClick={load}
          disabled={status === "Checking…"}
        >
          Refresh Octopus rates
        </button>
        <p role="status">
          {status} ·{" "}
          {data
            .map((d) => d.date)
            .filter((v, i, a) => a.indexOf(v) === i)
            .join(" / ")}
        </p>
        <small>
          Refresh contacts Octopus directly. Your IP is visible to them. No form
          entries are sent.
        </small>
      </section>
      <div aria-live="polite">
        {region &&
          offers.map((d) => {
            const fuels = dual ? [d.electric, d.gas] : [d.electric];
            const total = (d.price?.annual ?? 0) / 100;
            return (
              <section className="bills" key={d.code}>
                <h3>{d.name}</h3>
                {d.price && (
                  <p className="billTotal">
                    {money(total)} a year · {money(total / 12)} a month
                    {old !== null && (
                      <>
                        <br />
                        {difference(old, Math.round(total * 100))} than your
                        current bill
                      </>
                    )}
                  </p>
                )}
                {d.price && (
                  <details>
                    <summary>How this total is calculated</summary>
                    <p>
                      Energy used · {money(d.price.usage / 100)}
                      <br />
                      Standing charges · {money(d.price.standing / 100)}
                    </p>
                    <p>
                      We multiply each unit rate by annual usage and add 365
                      days of standing charges for each fuel. Exit fees are
                      separate.
                    </p>
                  </details>
                )}
                {fuels.map(([unit, standing, fee], index) => (
                  <p key={index}>
                    <b>{index ? "Gas" : "Electricity"}</b> · {unit}p/kWh +{" "}
                    {standing}p/day ·{" "}
                    {fee !== undefined
                      ? money(fee / 100) + " exit fee"
                      : "Check exit fee"}
                  </p>
                ))}
                <small>
                  {d.terms}{" "}
                  {d.source && <a href={d.source}>Rates dated {d.date} ↗</a>}
                </small>
              </section>
            );
          })}
      </div>
      <p>
        Estimates use the published VAT-inclusive rates for 365 days. Variable
        prices can change. Exit fees and discounts are excluded. Check dates,
        payment method and availability with the supplier before switching. Good
        Energy rates come from a dated tariff sheet. Refresh updates Octopus
        only.
      </p>
    </>
  );
}
export default function Bills({ title }: { title: string }) {
  const [current, change] = useState("");
  const [custom, offer] = useState("");
  const [fee, charge] = useState("");
  const [rise, increase] = useState("");
  const [months, duration] = useState("12");
  if (title === "Energy") return <Energy />;
  const social = title !== "TV";
  const old = amount(current),
    price = amount(custom),
    extra = amount(fee || "0"),
    later = amount(rise);
  const term = Number(months);
  const total =
    price !== null && extra !== null && (term === 12 || later !== null)
      ? price * term + (later ?? 0) * (12 - term) + extra
      : null;
  return (
    <>
      <p>
        Check the next 12 months against your current bill. Use monthly prices
        including tax, without account details.
      </p>
      <section className="bills">
        <Field label="Current monthly bill (£)" value={current} set={change} />
        <h3>Compare your own offer</h3>
        <Field label="New monthly price (£)" value={custom} set={offer} />
        <label>
          How long does that price last?
          <select value={months} onChange={(e) => duration(e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i === 11
                  ? "12 months or more"
                  : i + 1 + (i ? " months" : " month")}
              </option>
            ))}
          </select>
        </label>
        {term < 12 && (
          <Field
            label="Monthly price afterwards (£)"
            value={rise}
            set={increase}
          />
        )}
        <Field
          label="Setup and switching fees (£, optional)"
          value={fee}
          set={charge}
        />
        <div role="status">
          {total !== null && (
            <p className="billTotal">
              {money(total / 100)} for 12 months
              {old !== null && <> · {difference(old * 12, total)}</>}
            </p>
          )}
        </div>
        <small>
          Assumes your current price stays the same. Include any early exit fee
          in switching costs. Amounts stay in this tab.
        </small>
      </section>
      <h2>{social ? "UK social tariffs" : "UK streaming subscriptions"}</h2>
      <p>
        {social ? (
          <>
            These reduced prices require eligibility, usually qualifying
            benefits. Check coverage, allowances and terms with each provider.
            Listed by <a href={ofcom}>Ofcom</a>.
          </>
        ) : (
          "These packages include different services. Check what you’ll actually use."
        )}{" "}
        Prices checked 30 December 2026. Confirm current prices before
        switching.
      </p>
      <p>
        Listed totals assume 12 months at the published monthly price and
        exclude extras, fees and promotions. Only selected plans are shown.
      </p>
      {plans[title].map(([name, cost, desc, url]) => (
        <section key={name + desc} className="bills">
          <h3>{name}</h3>
          <p>{desc}</p>
          <b>
            {money(cost)}/month · {money(cost * 12)}/year
          </b>
          {old !== null && (
            <p className="billTotal">
              {difference(old * 12, Math.round(cost * 100) * 12)}
            </p>
          )}
          <p>
            <a href={url}>
              Check {social ? "eligibility" : "details"} with provider ↗
            </a>
          </p>
        </section>
      ))}
    </>
  );
}
