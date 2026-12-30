import { regional } from "../lib/market";
import { useState, useEffect } from "react";
import {
  library,
  authenticate,
  account,
  configured,
  type Saved,
} from "../lib/saves";
export default function Library({ resume }: { resume: (item: Saved) => void }) {
  const [items, set] = useState<Saved[]>(),
    [error, fail] = useState(false),
    [signed, login] = useState(false);
  useEffect(() => {
    Promise.all([library(), account()])
      .then(([list, user]) => {
        set(list);
        login(user);
      })
      .catch(() => fail(true));
  }, []);
  return (
    <>
      <p>
        {signed
          ? "Your account library. Sign out to see local saves."
          : "Saved in this browser only. Anyone using this browser profile can see these examples. Clearing site data removes them."}
      </p>
      {configured ? (
        <button onClick={() => authenticate(signed).catch(() => fail(true))}>
          {signed ? "Sign out" : "Sign in with Cloudflare Access"}
        </button>
      ) : (
        <small>Account sign-in and syncing are unavailable in this demo.</small>
      )}
      {error ? (
        <p role="alert">
          Storage unavailable. Check browser permissions and try again.
        </p>
      ) : !items ? (
        <p>Loading…</p>
      ) : !items.length ? (
        <p>
          No saved comparisons yet. Choose Save comparison on the results
          screen.
        </p>
      ) : (
        items.map((item) => (
          <div className="saved" key={item.id}>
            <strong>
              {item.answers.market || "UK"} · {item.answers.location} ·{" "}
              {regional(item.answers.market === "US").text(
                item.answers.type || "",
              )}
            </strong>
            <br />
            {regional(item.answers.market === "US").text(
              item.answers.cover || "",
            )}{" "}
            ·{" "}
            {new Date(item.date).toLocaleDateString(
              item.answers.market === "US" ? "en-US" : "en-GB",
            )}
            <br />
            <button onClick={() => resume(item)}>Review answers</button>{" "}
            <button
              onClick={() =>
                library(item.id)
                  .then(set)
                  .catch(() => fail(true))
              }
            >
              Delete
            </button>
          </div>
        ))
      )}
    </>
  );
}
