// Anonymous, best-effort counters. Reuse the existing D1 daily_quota table;
// no migration, identifier, cookie, event body, client properties or read API.
const events = Object.freeze({
  start: { kind: "funnel:start", cap: 500 },
  result_live: { kind: "funnel:result_live", cap: 30 },
  result_fallback: { kind: "funnel:result_fallback", cap: 30 },
  inquiry: { kind: "funnel:inquiry", cap: 30 },
});
const COUNTER_SQL =
  "INSERT INTO daily_quota(day,kind,calls) VALUES (?, ?, 1) " +
  "ON CONFLICT(day,kind) DO UPDATE SET calls=calls+1 WHERE calls < ?";

// Called only by known server-side events. Never persist request/user data.
// Storage failure must not block consultation or inquiry submission.
export async function recordFunnel(env, event, { privateAccess = false, now = new Date() } = {}) {
  if (
    privateAccess ||
    env?.ENABLE_LIVE !== "true" ||
    !env.LEADS ||
    !Object.hasOwn(events, event)
  ) return false;
  const { kind, cap } = events[event];
  try {
    const day = now.toISOString().slice(0, 10);
    const r = await env.LEADS.prepare(COUNTER_SQL).bind(day, kind, cap).run();
    return r.meta?.changes === 1;
  } catch {
    return false;
  }
}

const reply = (status) => new Response(null, {
  status,
  headers: { "cache-control": "no-store", "x-content-type-options": "nosniff" },
});

// Starts are deliberately approximate: no identifier, visitor fingerprint,
// login or extra CAPTCHA is needed. A same-origin browser can POST an empty
// body once per flow. A spoofed request can overcount up to the daily cap;
// no endpoint can increment any of the authenticated result/inquiry counters.
export async function handleFunnelStart(request, env, privateAccess = false) {
  const url = new URL(request.url);
  if (request.method !== "POST") return reply(405);
  const site = request.headers.get("sec-fetch-site");
  if (request.headers.get("origin") !== url.origin || (site && site !== "same-origin"))
    return reply(403);
  const length = request.headers.get("content-length");
  if (url.search || (length !== null && length !== "0") || (request.body !== null && length !== "0"))
    return reply(400);
  // Workers supplies an empty ReadableStream for a browser POST with
  // Content-Length: 0. Check the first chunk without buffering a payload.
  if (request.body !== null) {
    const reader = request.body.getReader();
    try {
      const { done, value } = await reader.read();
      if (!done && value?.byteLength) return reply(400);
    } catch { return reply(400); }
    finally { await reader.cancel().catch(()=>{}); }
  }
  await recordFunnel(env, "start", { privateAccess });
  // No counter value, cap status, or storage details are exposed to visitors.
  return reply(204);
}
