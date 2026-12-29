import { useState, useRef } from "react";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { demo } from "../lib/demo";
import { compare, gaps } from "../lib/compare";
import type { ComparisonRequest } from "../lib/domain";
type Field = keyof ComparisonRequest;
type Question = [Field, string, string[], string?];
const money = (n: number) => "£" + n.toLocaleString("en-GB");
const home: Question[] = [
  ["location", "Example location", ["York", "Cardiff", "Glasgow", "Belfast"]],
  [
    "type",
    "Property type",
    ["Detached", "Semi-detached", "Terraced", "Flat", "Bungalow"],
  ],
  ["tenure", "Ownership", ["Owned outright", "Mortgaged", "Rented"]],
  [
    "occupancy",
    "Who lives there?",
    ["Main residence", "Shared home", "Second home"],
  ],
];
const build: Question[] = [
  ["walls", "External walls", ["Brick", "Stone", "Timber", "Other"]],
  ["roof", "Roof material", ["Tile", "Slate", "Felt", "Other"]],
];
const history: Question[] = [
  ["insured", "Already insured?", ["Yes", "No"]],
  ["claims", "Claims in the past five years", ["None", "One", "Two or more"]],
  [
    "excess",
    "Preferred maximum excess",
    ["100", "200", "350", "500"],
    "The amount you would pay towards a claim. A higher excess can mean a lower premium.",
  ],
];
const cover: Question = [
  "cover",
  "Type of cover",
  ["Buildings and contents", "Buildings only", "Contents only"],
  "Buildings covers the structure. Contents covers belongings you could take with you.",
];
const rebuild: Question = [
  "buildings",
  "Rebuild cost",
  ["150000", "300000", "500000", "800000"],
  "Use the cost to rebuild the home, excluding the land.",
];
const belongings: Question = [
  "contents",
  "Contents value",
  ["20000", "40000", "70000", "120000"],
  "Use the cost to replace all belongings as new.",
];
const numeric = ["buildings", "contents", "excess"];
function format(k: Field, v: string) {
  return numeric.includes(k) ? money(Number(v)) : v;
}
export default function Journey({ exit }: { exit: () => void }) {
  const [a, set] = useState<Partial<Record<Field, string>>>({});
  const [step, go] = useState(0);
  const [error, fail] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const renting = a.tenure === "Rented";
  const kind = renting ? "Contents only" : a.cover;
  const fields: Question[] = [];
  if (!renting) fields.push(cover);
  if (kind && kind !== "Contents only") fields.push(...build, rebuild);
  if (kind && kind !== "Buildings only") fields.push(belongings);
  const groups = [home, fields, history];
  function move(n: number) {
    go(n);
    fail(false);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
  const req = {
    ...a,
    cover: kind,
    buildings: kind === "Contents only" ? undefined : Number(a.buildings),
    contents: kind === "Buildings only" ? undefined : Number(a.contents),
    excess: Number(a.excess),
    walls: kind === "Contents only" ? "" : a.walls || "",
    roof: kind === "Contents only" ? "" : a.roof || "",
  } as ComparisonRequest;
  return (
    <main className="journey">
      <div className="wrap">
        <button onClick={() => (step ? move(step - 1) : exit())}>
          <ChevronLeft size={17} />
          {step ? "Back" : "Home"}
        </button>
        <p className="notice">
          Demo only · Choose fictional answers. Nothing is saved or sent to
          insurers.
        </p>
        {step < 4 && (
          <>
            <small>Step {step + 1} of 4</small>
            <progress value={step + 1} max={4} aria-label="Your progress" />
          </>
        )}
        <h1 tabIndex={-1} ref={heading}>
          {
            [
              "About the home",
              "Choose your cover",
              "Insurance history & excess",
              "Check your answers",
              "Compare sample policies",
            ][step]
          }
        </h1>
        {step < 3 ? (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const missing = groups[step].find(([k]) => !a[k]);
              if (missing) {
                fail(true);
                document.getElementById(missing[0])?.focus();
              } else move(step + 1);
            }}
          >
            {renting && step === 1 && (
              <p>
                For this rented home we’ll compare contents only. The landlord
                normally arranges buildings cover.
              </p>
            )}
            {groups[step].map(([k, label, choices, hint]) => (
              <div className="field" key={k}>
                <label htmlFor={k}>{label}</label>
                {hint && <p id={k + "hint"}>{hint}</p>}
                <select
                  required
                  id={k}
                  aria-describedby={hint ? k + "hint" : undefined}
                  aria-invalid={error && !a[k]}
                  value={a[k] || ""}
                  onChange={(e) => set({ ...a, [k]: e.target.value })}
                >
                  <option value="">Choose an option</option>
                  {choices.map((c) => (
                    <option key={c} value={c}>
                      {format(k, c)}
                    </option>
                  ))}
                </select>
                {error && !a[k] && (
                  <span role="alert">
                    Choose an option for {label.toLowerCase()}.
                  </span>
                )}
              </div>
            ))}
            <button className="cta">
              Continue <ArrowRight />
            </button>
          </form>
        ) : step === 3 ? (
          <>
            {groups.map((group, i) => (
              <section key={i}>
                <button className="edit" onClick={() => move(i)}>
                  Edit {["home", "cover", "history"][i]}
                </button>
                {i === 1 && renting && <p>Contents only (rented)</p>}
                {group.map(([k, l]) => (
                  <p key={k}>
                    {l} <strong>{format(k, a[k]!)}</strong>
                  </p>
                ))}
              </section>
            ))}
            <button className="cta" onClick={() => move(4)}>
              See sample results <ArrowRight />
            </button>
          </>
        ) : (
          <Results request={req} edit={() => move(3)} exit={exit} />
        )}
      </div>
    </main>
  );
}
function Results({
  request: r,
  edit,
  exit,
}: {
  request: ComparisonRequest;
  edit: () => void;
  exit: () => void;
}) {
  const [sort, order] = useState<Parameters<typeof compare>[2]>("annual");
  const [match, filter] = useState(false),
    [damage, toggle] = useState(false);
  const list = compare(demo.quote(r), r, sort, match, damage);
  return (
    <>
      <p>
        <strong>Fictional providers and prices.</strong> These examples cannot
        be purchased. Monthly prices are annual costs divided by 12, rounded to
        pennies.
      </p>
      <p>
        {r.cover} · Excess up to {money(r.excess)} ·{" "}
        <button onClick={edit}>Edit answers</button>
      </p>
      <label>
        Sort by
        <select
          value={sort}
          onChange={(e) => order(e.target.value as typeof sort)}
        >
          <option value="annual">Annual price, lowest first</option>
          <option value="excess">Excess, lowest first</option>
          {!!r.buildings && (
            <option value="buildings">Buildings, highest first</option>
          )}
          {!!r.contents && (
            <option value="contents">Contents, highest first</option>
          )}
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={match}
          onChange={() => filter(!match)}
        />{" "}
        Meets cover and excess targets
      </label>
      <label>
        <input
          type="checkbox"
          checked={damage}
          onChange={() => toggle(!damage)}
        />{" "}
        Includes accidental damage
      </label>
      <p aria-live="polite">
        {list.length} sample policies
        {!list.length && " · Try removing a filter or editing your answers."}
      </p>
      {list.map((q) => (
        <article key={q.plan}>
          <small>Sample policy · {q.plan}</small>
          <h2>{q.provider.name}</h2>
          <strong>
            {money(q.annual)} a year · £{q.monthly.toFixed(2)} a month
          </strong>
          <p>
            {gaps(q, r).join(" · ") || "Meets your cover and excess targets"}
          </p>
          <dl>
            {Object.entries(q.limits).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v ? money(v) : "Excluded"}</dd>
              </div>
            ))}
          </dl>
          <p>Included · {q.benefit}</p>
          <p>Optional extra · {q.optional}</p>
          <p>Excludes · {q.exclusion}</p>
          <details>
            <summary>Sample policy document</summary>
            <p>
              {q.document} Only the cover types listed above apply. Optional
              extras are excluded from the price. This illustration has no
              contractual value.
            </p>
          </details>
        </article>
      ))}
      <button className="cta" onClick={exit}>
        Finish and clear answers
      </button>
    </>
  );
}
