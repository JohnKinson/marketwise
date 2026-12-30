import help from "../lib/help.json" with { type: "json" };
import { createRemoteJWKSet, jwtVerify } from "jose";
const keys = new Map();
const reply = (body, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
async function identity(request, env) {
  const issuer = env.ACCESS_ISSUER;
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token || !issuer || !env.ACCESS_AUD) return;
  if (!keys.has(issuer))
    keys.set(
      issuer,
      createRemoteJWKSet(new URL("/cdn-cgi/access/certs", issuer)),
    );
  const { payload } = await jwtVerify(token, keys.get(issuer), {
    issuer,
    audience: env.ACCESS_AUD,
    algorithms: ["RS256"],
    requiredClaims: ["exp", "sub"],
  });
  return payload.sub;
}
export async function handle(request, env, verify = identity) {
  const url = new URL(request.url);
  let owner;
  try {
    owner = await verify(request, env);
  } catch {
    return reply(null, 401);
  }
  if (!owner) return reply(null, 401);
  if (url.pathname === "/api/explain") {
    if (!env.AI) return reply(null, 503);
    if (
      request.method !== "POST" ||
      request.headers.get("Origin") !== url.origin ||
      request.headers.get("Content-Type") !== "application/json"
    )
      return reply(null, 403);
    if (Number(request.headers.get("Content-Length") ?? Infinity) > 100)
      return reply(null, 413);
    const index = (await request.json().catch(() => null))?.index;
    if (!Number.isInteger(index) || !help[index]) return reply(null, 400);
    try {
      const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct-fast", {
        messages: [
          {
            role: "system",
            content:
              "Shorten this text to plain British English. Retain qualifications and numbers. Add no facts or advice.",
          },
          { role: "user", content: help[index][2] },
        ],
        max_tokens: 110,
      });
      if (!result.response) return reply(null, 502);
      return reply({ text: result.response });
    } catch {
      return reply(null, 502);
    }
  }
  if (url.pathname === "/api/login")
    return Response.redirect(url.origin + "/", 303);
  if (url.pathname === "/api/session") return reply(true);
  if (url.pathname !== "/api/comparisons") return reply(null, 404);
  const query = (sql) => env.DB.prepare(sql);
  if (request.method !== "GET") {
    if (
      request.headers.get("Origin") !== url.origin ||
      request.headers.get("Content-Type") !== "application/json"
    )
      return reply(null, 403);
    if (Number(request.headers.get("Content-Length") ?? Infinity) > 4096)
      return reply(null, 413);
    const data = await request.json().catch(() => null);
    if (typeof data?.id !== "string" || !/^[a-f0-9-]{36}$/.test(data.id))
      return reply(null, 400);
    if (request.method === "DELETE")
      await query("DELETE FROM comparisons WHERE owner=? AND id=?")
        .bind(owner, data.id)
        .run();
    else if (request.method === "POST") {
      const a = data.answers;
      if (
        !a ||
        typeof a !== "object" ||
        Array.isArray(a) ||
        !a.location ||
        !a.cover ||
        JSON.stringify(a).length > 2048 ||
        Object.values(a).some((v) => typeof v !== "string" || v.length > 60)
      )
        return reply(null, 400);
      await query("INSERT INTO comparisons VALUES (?,?,?,?)")
        .bind(owner, data.id, new Date().toISOString(), JSON.stringify(a))
        .run();
    } else return reply(null, 405);
  }
  const { results } = await query(
    "SELECT id,saved_at as date,answers FROM comparisons WHERE owner=? ORDER BY saved_at DESC",
  )
    .bind(owner)
    .all();
  return reply(
    results.map((row) => ({ ...row, answers: JSON.parse(row.answers) })),
  );
}
export default { fetch: (request, env) => handle(request, env) };
