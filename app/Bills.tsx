import { useState } from "react";
import {
  api,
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
  const [region, choose] = useState<Region | "">("");
  const [electric, usage] = useState("");
  const [gas, heat] = useState("");
  const [annual, baseline] = useState("");
  const old = amount(annual);
  const [dual, both] = useState(false);
  const [data, update] = useState(rates);
  const [status, report] = useState("Published snapshot");
  const valid =
    region && /^\d{1,6}$/.test(electric) && (!dual || /^\d{1,6}$/.test(gas));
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
        Compare two Octopus tariffs using your annual usage. For single-rate
        electricity in Great Britain, with optional gas.
      </p>
      <section className="bills">
        <label>
          Electricity supply region
          <select
            value={region}
            onChange={(e) => choose(e.target.value as Region)}
          >
            <option value="">Choose your region</option>
            {Object.entries(regions)
              .sort((a, b) => a[1].localeCompare(b[1]))
              .map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
          </select>
        </label>
        <Field
          whole
          label="Electricity per year (kWh)"
          value={electric}
          set={usage}
        />
        <label>
          <input
            type="checkbox"
            checked={dual}
            onChange={(e) => {
              both(e.target.checked);
              baseline("");
            }}
          />{" "}
          Include gas
        </label>
        {dual && (
          <Field whole label="Gas per year (kWh)" value={gas} set={heat} />
        )}
        <button
          onClick={() => {
            usage("2700");
            heat("11500");
          }}
        >
          Use example usage
        </button>
        <p>
          Find yearly kWh on your bill. Use your electricity region for both
          fuels.
        </p>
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
          data.map((d, i) => {
            const fuels = dual
              ? [d.electricity[region], d.gas[region]]
              : [d.electricity[region]];
            const total =
              fuels.reduce(
                (sum, [unit, standing], j) =>
                  sum + unit * Number(j ? gas : electric) + standing * 365,
                0,
              ) / 100;
            return (
              <section className="bills" key={d.code}>
                <h3>{d.name}</h3>
                {valid && (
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
                {fuels.map(([unit, standing, fee], index) => (
                  <p key={index}>
                    <b>{index ? "Gas" : "Electricity"}</b> · {unit}p/kWh +{" "}
                    {standing}p/day · {money(fee / 100)} exit fee
                  </p>
                ))}
                <small>
                  {i ? "Monthly Direct Debit" : "Variable rate"} ·{" "}
                  <a href={api + d.code + "/"}>Source rates ↗</a>
                </small>
              </section>
            );
          })}
      </div>
      <p>
        Estimates use the published VAT-inclusive rates for 365 days. Variable
        prices can change. Exit fees and discounts are excluded. Check dates,
        payment method and availability with{" "}
        <a href="https://octopus.energy/">Octopus Energy</a> before switching.
        Only one supplier is shown.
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
