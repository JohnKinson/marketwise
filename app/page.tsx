"use client";
import { detect, privacy, preference, regional } from "../lib/market";
import { useEffect, useState, useRef } from "react";
import {
  ArrowRight,
  House,
  Tv,
  Car,
  Smartphone,
  Zap,
  Wifi,
  Bookmark,
  ChevronDown,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import Library from "./Library";
import type { Saved } from "../lib/saves";
import Link from "next/link";
import { slug } from "../lib/topics";
import Journey from "./Journey";
const products = [
  ["Home insurance", House],

  ["Car insurance", Car],

  ["Energy", Zap],
  ["Broadband", Wifi],
  ["TV", Tv],
  ["Phones", Smartphone],
] as const;
const notes = {
  "About Marketwise Compare":
    "Marketwise Compare is a TELOS project helping households understand the trade-offs between price, cover and risk. This early version explores UK and US home insurance.",
  "How we make money":
    "This demo earns no commission. We may receive referral or transaction fees in future. We intend to disclose commercial arrangements before you choose a policy.",
  "How we compare":
    "We show four fictional policies sorted by annual price. Example premiums use cover amounts and a simple claims adjustment. Other answers illustrate the future journey. Commission and ownership never affect the order. WARDEN is a proposed separate TELOS business and has no products here.",
  Privacy:
    privacy +
    " Choose fictional examples only. Unsaved answers stay in this tab. Saved examples remain in this browser until deleted. Other pages on the same hosting origin can access browser storage. If account sync is enabled, signed-in saves go to your account. We use no analytics. A hosting service may log normal web requests.",
  "Terms and conditions":
    "This demonstration provides examples for testing only. It offers no insurance, advice or contractual cover.",
  Accessibility:
    "Use Tab to move between controls, Enter to activate buttons and Escape to dismiss a dialog. We are working towards WCAG 2.2 AA. A full audit is pending.",
  Contact:
    "For prototype feedback, contact the person who shared this demo. A customer support channel is not yet available.",
  "Regulatory information":
    "This prototype does not arrange insurance. No regulatory approval is claimed. Regulatory review is required before a live service can launch.",
  Saved: "Review your examples.",
};
type Topic = keyof typeof notes;
function Brand() {
  return (
    <span
      className="lockup"
      role="img"
      aria-label="Marketwise Compare. It pays to be wise."
    />
  );
}
export default function Page() {
  const [active, start] = useState(false),
    [menu, open] = useState(""),
    [mobile, show] = useState(false);
  const [selected, select] = useState<Saved>();
  const [visible, display] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [topic, choose] = useState<Topic>("About Marketwise Compare");
  const [market, region] = useState("UK");
  const pending = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    pending.current = controller;
    const timer = setTimeout(() => controller.abort(), 3000);
    detect(controller.signal)
      .then((m) => {
        if (!controller.signal.aborted) region(m);
      })
      .catch(() => {});
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);
  const us = market === "US";
  const { text, fee, symbol } = regional(us);
  function close() {
    show(false);
    open("");
  }
  function info(t: Topic) {
    choose(t);
    display(true);
    close();
    dialog.current?.showModal();
  }
  const [preview, setPreview] = useState(false);
  function launch(item?: Saved, sample = false) {
    setPreview(sample);
    pending.current?.abort();
    select(item);
    dialog.current?.close();
    close();
    start(true);
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      document.querySelector("h1")?.focus({ preventScroll: true }),
    );
  }
  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <div className="wrap bar">
          <button
            onClick={() => {
              close();
              start(false);
              window.scrollTo(0, 0);
            }}
            aria-label="Marketwise Compare home"
          >
            <Brand />
          </button>
          <nav className={mobile ? "open" : ""}>
            {["Insurance", "Household bills"].map((n, i) => (
              <div className="drop" key={n}>
                <button
                  aria-expanded={menu === n}
                  onClick={() => open(menu === n ? "" : n)}
                >
                  {n}
                  <ChevronDown size={16} />
                </button>
                {menu === n && (
                  <div className="options">
                    {products.slice(i ? 2 : 0, i ? 6 : 2).map(([name]) =>
                      name === "Home insurance" ? (
                        <button key={name} onClick={() => launch()}>
                          {name} · Demo
                        </button>
                      ) : (
                        <Link
                          href={"/" + slug(name) + "/"}
                          key={name}
                          target={active ? "_blank" : undefined}
                        >
                          {name} →
                        </Link>
                      ),
                    )}
                  </div>
                )}
              </div>
            ))}
            <Link href="/guides/" target={active ? "_blank" : undefined}>
              Guides
            </Link>
            <Link
              href="/about-marketwise-compare/"
              target={active ? "_blank" : undefined}
            >
              About us
            </Link>
          </nav>
          <button className="login" onClick={() => info("Saved")}>
            <Bookmark size={18} />
            Saved
          </button>
          <button
            className="mobile"
            aria-label="Menu"
            aria-expanded={mobile}
            onClick={() => show(!mobile)}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <div id="main" onClick={close}>
        {active ? (
          <Journey
            preview={preview}
            key={selected?.id || (preview ? "sample" : "new")}
            us={selected ? selected.answers.market === "US" : us}
            initial={selected}
            exit={() => {
              start(false);
              window.scrollTo(0, 0);
            }}
          />
        ) : (
          <main>
            <section className="hero">
              <div className="wrap intro">
                <div className="copy">
                  <div className="region">
                    <div className="eyebrow">
                      {us ? "Homeowners & renters insurance" : "Home insurance"}
                    </div>
                    <select
                      aria-label="Country"
                      value={market}
                      onChange={(e) => {
                        pending.current?.abort();
                        region(e.target.value);
                        try {
                          localStorage.setItem(preference, e.target.value);
                        } catch {}
                      }}
                    >
                      <option value="UK">UK · £</option>
                      <option value="US">US · $</option>
                    </select>
                  </div>
                  <h1>
                    See what your
                    <br />
                    money <em>covers.</em>
                  </h1>
                  <p>
                    Explore four sample policies. Compare what’s included and
                    how much you’d pay if you made a claim.
                  </p>
                  <div className="startActions">
                    <button className="cta" onClick={() => launch()}>
                      Compare home insurance <ArrowRight size={20} />
                    </button>
                    <button
                      className="previewLink"
                      onClick={() => launch(undefined, true)}
                    >
                      See sample results <ArrowRight size={17} />
                    </button>
                  </div>
                  <small>
                    <ShieldCheck size={17} /> Fictional prices · No sign-up or
                    personal details
                  </small>
                </div>
                <div
                  className="art"
                  role="img"
                  aria-label="A curious tawny owl with golden eyes and a curious head tilt"
                >
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            </section>
            <section className="wrap catalogue">
              <h2>What else would you like to compare?</h2>
              <div className="tiles">
                {products.slice(1).map(([name, Icon], index) => (
                  <Link key={name} href={"/" + slug(name) + "/"}>
                    <span className="categoryIcon">
                      <Icon size={26} strokeWidth={1.8} />
                    </span>
                    <span>
                      {name}
                      <small>
                        {
                          [
                            us ? "Deductibles & repairs" : "Excess & repairs",
                            us ? "Electricity costs" : "Electricity & gas",
                            us ? "Speed & setup fees" : "Compare broadband",
                            us ? "Sports packages" : "Streaming costs",
                            us ? "Mobile data plans" : "Mobile bills",
                          ][index]
                        }
                      </small>
                    </span>
                    <ArrowRight size={17} />
                  </Link>
                ))}
              </div>
            </section>
            <section className="how">
              <div className="wrap">
                <h2>How it works</h2>
                <div className="steps">
                  {[
                    "Tell us what you need",
                    "Compare your options",
                    "Choose what works for you",
                  ].map((x, i) => (
                    <div key={x}>
                      <b>0{i + 1}</b>
                      <h3>{x}</h3>
                      <p>
                        {
                          [
                            "Choose a sample home, a car repair scenario or a household plan.",
                            text(
                              "Compare premiums and excesses, or see how usage and fees change your bills.",
                            ),
                            "See which examples meet your needs. Check what’s included before comparing prices.",
                          ][i]
                        }
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            <section className="guideband">
              <div className="wrap">
                <h2>What would you pay on a claim?</h2>
                <p>
                  Change the {fee} to see how you’d split a covered {symbol}900
                  repair with your insurer.
                </p>
                <Example us={us} />
                {!us && (
                  <Link href="/guides/#excess">Read the excess guide →</Link>
                )}
              </div>
            </section>
            <section className="wrap trust">
              <h2>Questions about the demo</h2>
              {[
                [
                  "Can I buy one of the policies?",
                  "No. The insurance policies are fictional. UK household bill tools use selected published prices. You can explore trade-offs without entering any personal details.",
                ],
                [
                  "How do I compare two policies?",
                  "Tick Compare on two results. Scroll up to Your shortlist to see premiums, excesses and exclusions together. Clear the shortlist to start again.",
                ],
                [
                  "Where are my saved examples?",
                  "Open Saved at the top of the page in the same browser. Review your answers or delete an example. The prices are recalculated each time.",
                ],
              ].map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{text(a)}</p>
                </details>
              ))}
            </section>
            <section className="wrap trust">
              <h2>Behind the comparison</h2>
              {(
                ["How we compare", "How we make money", "Privacy"] as Topic[]
              ).map((k) => (
                <details key={k}>
                  <summary>{k}</summary>
                  <p>{notes[k]}</p>
                  <Link href={"/" + slug(k) + "/"}>Read more →</Link>
                </details>
              ))}
            </section>
          </main>
        )}
        <footer>
          <div className="wrap">
            <Brand />
            <div className="links">
              {(Object.keys(notes) as Topic[]).slice(0, -1).map((k) => (
                <Link
                  key={k}
                  href={"/" + slug(k) + "/"}
                  target={active ? "_blank" : undefined}
                >
                  {k}
                </Link>
              ))}
            </div>
            <small>
              Marketwise Compare by TELOS · Prototype · All legal information is
              draft and unapproved.
            </small>
          </div>
        </footer>
      </div>
      <dialog
        onClose={() => display(false)}
        ref={dialog}
        aria-labelledby="title"
      >
        <button aria-label="Close" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h2 id="title">{topic}</h2>
        {topic === "Saved" ? (
          visible && <Library resume={launch} />
        ) : (
          <p>{notes[topic]}</p>
        )}
        <small>Prototype · Draft information only</small>
      </dialog>
    </div>
  );
}

function Example({ us }: { us: boolean }) {
  const { symbol, fee } = regional(us);
  const [cost, change] = useState(250);
  return (
    <div className="example">
      <label>
        Example {fee} · {symbol}
        {cost}
        <input
          type="range"
          min="50"
          max="850"
          step="50"
          value={cost}
          onChange={(e) => change(Number(e.target.value))}
        />
      </label>
      <output>
        You pay {symbol}
        {cost} · Insurer pays {symbol}
        {900 - cost}
      </output>
    </div>
  );
}
