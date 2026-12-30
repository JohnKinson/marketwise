"use client";
import { useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { match } from "../lib/help";
import help from "../lib/help.json";
export default function Ask() {
  const ref = useRef<HTMLDialogElement>(null);
  const [index, pick] = useState<number | null>(null),
    [extra, set] = useState("");
  const request = useRef<AbortController | null>(null);
  function select(i: number | null) {
    request.current?.abort();
    set("");
    pick(i);
  }
  async function simplify() {
    const controller = new AbortController();
    request.current = controller;
    set("Working…");
    try {
      const r = await fetch("/api/explain", {
        method: "POST",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ index }),
        signal: controller.signal,
      });
      if (!r.ok) throw Error();
      const data = await r.json();
      if (!controller.signal.aborted)
        set("AI explanation · Check against the original above. " + data.text);
    } catch {
      if (!controller.signal.aborted)
        set(
          "The shorter version is unavailable. You can still read the original above.",
        );
    }
  }
  return (
    <>
      <button
        className="ask"
        onClick={() => ref.current?.showModal()}
        aria-label="Ask Marketwise"
      >
        <MessageCircle size={20} />
        <span>Ask Marketwise</span>
      </button>
      <dialog
        className="assistant"
        ref={ref}
        aria-labelledby="ask-title"
        onClose={() => {
          select(null);
          ref.current?.querySelector("form")?.reset();
        }}
      >
        <button aria-label="Close help" onClick={() => ref.current?.close()}>
          <X />
        </button>
        <h2 id="ask-title">Ask Marketwise</h2>
        <p>
          Ask about home insurance or using the demo. Questions stay on this
          device. Leave out personal details.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            select(
              match(String(new FormData(e.currentTarget).get("question"))),
            );
          }}
        >
          <label>
            Your question
            <input
              name="question"
              maxLength={180}
              required
              autoComplete="off"
              placeholder="What is a voluntary excess?"
            />
          </label>
          <button className="cta">Find an answer</button>
        </form>
        <div aria-live="polite">
          {index !== null && (
            <div className="answer">
              {index >= 0 ? (
                <>
                  <strong>{help[index][0]}</strong>
                  <p>{help[index][2]}</p>
                  {process.env.NEXT_PUBLIC_WORKERS_AI === "true" && (
                    <>
                      <button
                        disabled={extra === "Working…"}
                        onClick={simplify}
                      >
                        Simplify with Cloudflare AI
                      </button>
                      <p>{extra}</p>
                    </>
                  )}
                </>
              ) : index === -2 ? (
                "I can explain terms and show differences. For personal recommendations or a claim decision, speak to an authorised adviser or your insurer."
              ) : (
                "I couldn’t match that question. Try one of the topics below."
              )}
            </div>
          )}
        </div>
        <details>
          <summary>Browse all questions</summary>
          {help.map(([title], i) => (
            <button
              key={title}
              onClick={(e) => {
                select(i);
                e.currentTarget.closest("details")?.removeAttribute("open");
                ref.current?.querySelector("input")?.focus();
              }}
            >
              {title}
            </button>
          ))}
        </details>
        <small>
          Local machine learning matches questions to written answers. General
          information only.
        </small>
      </dialog>
    </>
  );
}
