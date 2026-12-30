import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { handle } from "./worker.mjs";
const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("schema.sql", import.meta.url), "utf8"));
const env = {
  DB: {
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        bind(...args) {
          return {
            run: () => stmt.run(...args),
            all: () => ({ results: stmt.all(...args) }),
          };
        },
      };
    },
  },
};
const id = crypto.randomUUID();
const call = (method, user, origin = "https://demo.test") => {
  const body =
    method === "GET"
      ? undefined
      : JSON.stringify({
          id,
          answers: { location: "York", cover: "Contents only" },
        });
  return handle(
    new Request("https://demo.test/api/comparisons", {
      method,
      body,
      headers: {
        origin,
        "Content-Type": "application/json",
        "Content-Length": String(body?.length || 0),
      },
    }),
    env,
    user ? async () => user : undefined,
  );
};
assert.equal((await call("GET")).status, 401);
assert.equal((await call("POST", "a", "https://other.test")).status, 403);
assert.equal((await (await call("POST", "a")).json()).length, 1);
assert.equal((await (await call("DELETE", "b")).json()).length, 0);
assert.equal((await (await call("GET", "a")).json())[0].id, id);
assert.equal((await (await call("DELETE", "a")).json()).length, 0);
console.log("Worker storage and access checks passed");
const explain = (index) =>
  handle(
    new Request("https://demo.test/api/explain", {
      method: "POST",
      headers: {
        Origin: "https://demo.test",
        "Content-Type": "application/json",
        "Content-Length": "30",
      },
      body: JSON.stringify({ index }),
    }),
    {
      AI: { run: async (_, args) => ({ response: args.messages[1].content }) },
    },
    async () => "tester",
  );
assert.equal((await explain(999)).status, 400);
assert.match((await (await explain(0)).json()).text, /£650/);
