import { regional, validPlace } from "../lib/market";
import { Summary, Reminder } from "./PolicyGuide";
import { library, account, type Saved } from "../lib/saves";
import Shortlist from "./Shortlist";
import { Bookmark, Check } from "lucide-react";
import { useState, useRef } from "react";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { demo } from "../lib/demo";
import { compare } from "../lib/compare";
import type { ComparisonRequest } from "../lib/domain";
type Field = keyof ComparisonRequest;
type Question = [Field, string, string[], string?];

const baseHome: Question[] = [
  ["location", "Example location", ["York", "Cardiff", "Glasgow", "Belfast"]],
  [
    "type",
    "Property type",
    ["Detached", "Semi-detached", "Terraced", "Flat", "Bungalow"],
  ],
  [
    "bedrooms",
    "Number of bedrooms",
    ["Studio", "1", "2", "3", "4", "5 or more"],
  ],
  ["tenure", "Ownership", ["Owned outright", "Mortgaged", "Rented"]],
  [
    "occupancy",
    "Who lives there?",
    ["Main residence", "Shared home", "Second home"],
  ],
];
const build: Question[] = [
  [
    "age",
    "When was the home built?",
    ["Before 1900", "1900–1949", "1950–1999", "2000 onwards"],
    "An approximate construction period is enough for this example.",
  ],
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
export default function Journey({
  exit,
  initial,
  us,
}: {
  initial?: Saved;
  us: boolean;
  exit: () => void;
}) {
  const [a, set] = useState<Partial<Record<Field, string>>>(
    initial?.answers || {},
  );
  const [guided, guide] = useState(false);
  const [position, advance] = useState(0);
  const [step, go] = useState(initial ? 3 : 0);
  const [error, fail] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const { text, money, fee } = regional(us);
  const home: Question[] = [...baseHome];
  if (us)
    home[0] = [
      "location",
      "Example location",
      ["Boston", "Chicago", "Austin", "Seattle"],
    ];
  function format(k: Field, v: string) {
    return numeric.includes(k)
      ? money(Number(v))
      : k === "location"
        ? v
        : text(v);
  }
  const place = us ? "City or ZIP code" : "Town, city or postcode";
  const valid = validPlace(a.location || "", us);
  const locationInput = (
    <div className="place">
      <label htmlFor="location">{place}</label>
      <input
        id="location"
        autoComplete="off"
        maxLength={60}
        placeholder={us ? "e.g. Denver or 80202" : "e.g. Swansea or SA1 1AA"}
        value={a.location || ""}
        aria-invalid={error && !valid}
        onChange={(e) => set({ ...a, location: e.target.value })}
      />
      {error && !valid && (
        <span role="alert">
          Enter a {place.toLowerCase()} or choose an example.
        </span>
      )}
      <small>
        Use an example area only. No street address. Location doesn’t affect
        sample prices.
      </small>
    </div>
  );
  const renting = a.tenure === "Rented";
  const kind = renting ? "Contents only" : a.cover;
  const fields: Question[] = [];
  if (!renting) fields.push(cover);
  if (kind && kind !== "Contents only") fields.push(...build, rebuild);
  if (kind && kind !== "Buildings only") fields.push(belongings);
  const past = [...history];
  if (a.claims && a.claims !== "None")
    past.splice(2, 0, [
      "claimType",
      "Most recent claim",
      ["Escape of water", "Theft", "Storm", "Accidental damage", "Other"],
    ]);
  if (a.insured === "Yes")
    past.splice(1, 0, [
      "renewal",
      "When does the policy renew?",
      ["Within a month", "In 1–3 months", "Later"],
      "Check the renewal date to avoid paying for overlapping cover.",
    ]);
  const groups = [home, fields, past];
  const answers = Object.fromEntries(
    groups.flat().map(([key]) => [key, a[key]]),
  );
  answers.market = us ? "US" : "UK";
  answers.location = a.location?.trim();
  answers.cover = kind;
  function move(n: number, offset = 0) {
    advance(offset);
    go(n);
    fail(false);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
  const req = {
    ...answers,
    cover: kind,
    buildings: kind === "Contents only" ? undefined : Number(a.buildings),
    contents: kind === "Buildings only" ? undefined : Number(a.contents),
    excess: Number(a.excess),
    walls: kind === "Contents only" ? "" : a.walls || "",
    roof: kind === "Contents only" ? "" : a.roof || "",
  } as ComparisonRequest;
  return (
    <main className={step === 4 ? "journey results" : "journey"}>
      <div className="wrap">
        <button
          onClick={() =>
            guided && position
              ? move(step, position - 1)
              : step
                ? move(
                    step - 1,
                    guided && step <= 3 ? groups[step - 1].length - 1 : 0,
                  )
                : exit()
          }
        >
          <ChevronLeft size={17} />
          {step || position ? "Back" : "Home"}
        </button>
        <p className="notice">
          {us ? "US · USD" : "UK · GBP"} · Demo only · Choose fictional answers.
          Only save examples. No answers go to insurers.
        </p>
        {step < 4 && (
          <>
            <div className="rail">
              {["Home", "Cover", "History", "Review"].map((name, i) => (
                <button
                  key={name}
                  disabled={i >= step}
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => move(i)}
                >
                  {i < step ? <Check size={16} /> : i + 1} {name}
                </button>
              ))}
            </div>
            <progress value={step + 1} max={4} aria-label="Your progress" />
          </>
        )}
        <h1 tabIndex={-1} ref={heading}>
          {
            [
              "About the home",
              us ? "Choose your coverage" : "Choose your cover",
              "Insurance history & " + fee,
              "Check your answers",
              "Compare sample policies",
            ][step]
          }
        </h1>
        {step < 3 && (
          <div className="switcher">
            <button
              aria-pressed={!guided}
              onClick={() => {
                guide(false);
                move(step);
              }}
            >
              Quick form
            </button>
            <button
              aria-pressed={guided}
              onClick={() => {
                guide(true);
                move(step);
              }}
            >
              Guide me
            </button>
          </div>
        )}
        {step < 3 && guided ? (
          <section className="coach" key={step + "-" + position}>
            {groups[step]
              .slice(position, position + 1)
              .map(([k, label, choices, hint]) => (
                <div key={k}>
                  <small>Question {position + 1} in this section</small>
                  <h2>
                    {(
                      {
                        location: "Where is our example home?",
                        type: "What kind of home is it?",
                        bedrooms: "How many bedrooms does it have?",
                        tenure: "Do you rent or own this home?",
                        cover: "What would you like to protect?",
                        walls: "What are the outside walls made of?",
                        roof: "What covers the roof?",
                        buildings: "How much would it cost to rebuild?",
                        contents: "What would replacing your belongings cost?",
                        insured: "Is the property already insured?",
                        claims: "How many claims were made in five years?",
                        claimType: "What was the last claim for?",
                        excess: "What’s the most you’d pay towards a claim?",
                      } as Partial<Record<Field, string>>
                    )[k] || text(label)}
                  </h2>
                  <p>
                    {(hint && text(hint)) ||
                      (renting && step === 1
                        ? "We’ll compare contents only because you rent."
                        : "Select an example to continue.")}
                  </p>
                  {renting && k === "contents" && (
                    <p>{text("Contents only")} for this rented home.</p>
                  )}
                  {k === "location" && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (valid) move(0, 1);
                        else fail(true);
                      }}
                    >
                      {locationInput}
                      <button className="cta">
                        Continue <ArrowRight />
                      </button>
                    </form>
                  )}
                  <div className="answers">
                    {choices.map((c) => (
                      <button
                        key={c}
                        aria-pressed={a[k] === c}
                        onClick={() => {
                          set({ ...a, [k]: c });
                          const more =
                            position < groups[step].length - 1 || k === "cover";
                          if (more) move(step, position + 1);
                          else move(step + 1);
                        }}
                      >
                        {format(k, c)}
                        <ArrowRight size={17} />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
          </section>
        ) : step < 3 ? (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const missing = groups[step].find(([k]) =>
                k === "location" ? !valid : !a[k],
              );
              if (missing) {
                fail(true);
                document.getElementById(missing[0])?.focus();
              } else move(step + 1);
            }}
          >
            {step === 0 && Object.keys(a).length > 0 && (
              <div className="example">
                {
                  home.filter(([key]) => (key === "location" ? valid : a[key]))
                    .length
                }{" "}
                of {home.length} answered
              </div>
            )}
            {step === 0 && !Object.keys(a).length && (
              <button
                type="button"
                className="example"
                onClick={() => {
                  set({
                    location: us ? "Boston" : "York",
                    type: "Semi-detached",
                    bedrooms: "3",
                    tenure: "Mortgaged",
                    occupancy: "Main residence",
                    cover: "Buildings and contents",
                    age: "1950–1999",
                    walls: "Brick",
                    roof: "Tile",
                    buildings: "300000",
                    contents: "40000",
                    insured: "No",
                    claims: "None",
                    excess: "200",
                  });
                  move(3);
                }}
              >
                Try a pre-filled example home <ArrowRight size={16} />
              </button>
            )}
            {renting && step === 1 && (
              <p>
                {us
                  ? "This renters example compares personal property only. It excludes liability and additional living expenses."
                  : "For this rented home we’ll compare contents only. The landlord normally arranges buildings cover."}
              </p>
            )}
            {groups[step].map(([k, label, choices, hint]) => (
              <fieldset
                className="field"
                key={k}
                aria-describedby={hint ? k + "hint" : undefined}
              >
                <legend>{text(label)}</legend>
                {k === "location" && locationInput}
                {hint && <p id={k + "hint"}>{text(hint)}</p>}
                <div className="picks">
                  {choices.map((c, i) => (
                    <label key={c}>
                      <input
                        type="radio"
                        required={k !== "location"}
                        name={k}
                        id={i === 0 && k !== "location" ? k : undefined}
                        value={c}
                        checked={a[k] === c}
                        aria-describedby={
                          error && !a[k] ? k + "error" : undefined
                        }
                        onChange={() => set({ ...a, [k]: c })}
                      />
                      {format(k, c)}
                    </label>
                  ))}
                </div>
                {error && k !== "location" && !a[k] && (
                  <span role="alert" id={k + "error"}>
                    Choose an option for {label.toLowerCase()}.
                  </span>
                )}
              </fieldset>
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
                {i === 1 && renting && <p>{text("Contents only")} (rented)</p>}
                {group.map(([k, l]) => (
                  <p key={k}>
                    {text(l)} <strong>{format(k, a[k]!)}</strong>
                  </p>
                ))}
              </section>
            ))}
            <button className="cta" onClick={() => move(4)}>
              See sample results <ArrowRight />
            </button>
          </>
        ) : (
          <Results
            answers={answers}
            request={req}
            edit={() => move(3)}
            exit={exit}
          />
        )}
      </div>
    </main>
  );
}
function Results({
  answers,
  request: r,
  edit,
  exit,
}: {
  answers: Saved["answers"];
  request: ComparisonRequest;
  edit: () => void;
  exit: () => void;
}) {
  const [sort, order] = useState<Parameters<typeof compare>[2]>("annual");
  const [match, filter] = useState(false),
    [damage, toggle] = useState(false);
  const { text, symbol, money, fee } = regional(r.market === "US");
  const quotes = demo.quote(r);
  const [plans, pick] = useState<string[]>([]);
  const [message, notify] = useState("");
  async function save() {
    notify("Saving…");
    try {
      const signed = await account();
      await library({
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        answers,
      });
      notify(signed ? "Saved to your account" : "Saved in this browser");
    } catch {
      notify("Could not save. Try again");
    }
  }
  const list = compare(quotes, r, sort, match, damage);
  const hidden = quotes
    .filter((q) => plans.includes(q.plan) && !list.includes(q))
    .map((q) => q.provider.name);

  return (
    <>
      <p>
        <strong>Fictional providers and prices.</strong> These examples cannot
        be purchased. Monthly prices are annual costs divided by 12, rounded to
        {r.market === "US" ? "cents" : "pennies"}.
      </p>
      <p>
        {text(r.cover)} · {text("Excess")} up to {money(r.excess)} ·{" "}
        <button onClick={edit}>Edit answers</button>
      </p>
      <button
        className="cta"
        onClick={save}
        disabled={!!message && !message.startsWith("Could")}
      >
        <Bookmark size={18} />
        <span aria-live="polite">{message || "Save comparison"}</span>
      </button>
      <p>
        Saving keeps these example answers in your browser or signed-in account.
        Manage them under Saved.
      </p>
      <div className="filter">
        <label>
          Sort by
          <select
            value={sort}
            onChange={(e) => order(e.target.value as typeof sort)}
          >
            <option value="annual">Annual price, lowest first</option>
            <option value="excess">{text("Excess")}, lowest first</option>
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
          Meets cover and {fee} targets
        </label>
        <label>
          <input
            type="checkbox"
            checked={damage}
            onChange={() => toggle(!damage)}
          />{" "}
          Includes accidental damage
        </label>
      </div>
      {(match || damage) && (
        <div>
          <button
            onClick={() => {
              filter(false);
              toggle(false);
            }}
          >
            Reset filters
          </button>
        </div>
      )}
      {plans.length > 0 && (
        <Shortlist
          outsideFilters={hidden}
          request={r}
          items={quotes.filter((q) => plans.includes(q.plan))}
          clear={() => pick([])}
        />
      )}
      <p aria-live="polite">
        {list.length} sample policies
        {!list.length && " · Try removing a filter or editing your answers."}
      </p>
      <div className="policies">
        {list.map((q) => (
          <article key={q.plan}>
            <label>
              <input
                type="checkbox"
                checked={plans.includes(q.plan)}
                disabled={plans.length === 2 && !plans.includes(q.plan)}
                onChange={() =>
                  pick(
                    plans.includes(q.plan)
                      ? plans.filter((x) => x !== q.plan)
                      : [...plans, q.plan],
                  )
                }
              />{" "}
              Compare {q.provider.name}
            </label>
            <small>Sample policy · {q.plan}</small>
            <h2>{q.provider.name}</h2>
            <strong>
              {money(q.annual)} a year · {symbol}
              {q.monthly.toFixed(2)} a month
            </strong>
            <Summary q={q} r={r} />
            <dl>
              {Object.entries(q.limits).map(([k, v]) => (
                <div key={k}>
                  <dt>{text(k)}</dt>
                  <dd>{v ? money(v) : "Excluded"}</dd>
                </div>
              ))}
            </dl>

            <details>
              <summary>Sample policy document</summary>
              <p>
                {text(q.document)} Only the cover types listed above apply.
                Optional extras are excluded from the price. This illustration
                has no contractual value.
              </p>
            </details>
          </article>
        ))}
      </div>
      <Reminder />
      <button className="cta" onClick={exit}>
        Finish and clear answers
      </button>
    </>
  );
}
