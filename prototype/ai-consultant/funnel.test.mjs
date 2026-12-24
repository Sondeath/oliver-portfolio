import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { handleFunnelStart, recordFunnel } from "./funnel.mjs";

function setup() {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE daily_quota(day TEXT NOT NULL,kind TEXT NOT NULL,calls INTEGER NOT NULL CHECK(calls>=0),PRIMARY KEY(day,kind));");
  const writes = [];
  const env = {
    ENABLE_LIVE: "true",
    LEADS: {
      prepare(sql) {
        return {
          bind(...args) {
            writes.push(args);
            return {
              async run() {
                return { meta: { changes: Number(db.prepare(sql).run(...args).changes) } };
              },
            };
          },
        };
      },
    },
  };
  return { env, writes, db, rows: () => db.prepare("SELECT day,kind,calls FROM daily_quota ORDER BY day,kind").all().map(row => ({...row})) };
}
const origin = "https://ai.oliverlibic.dev";
const req = (opts = {}, suffix = "") => new Request(origin + "/api/funnel-start" + suffix, {
  method: "POST",
  ...opts,
  headers: { origin, "sec-fetch-site":"same-origin", ...opts.headers },
});
const today = new Date().toISOString().slice(0, 10);

test("empty same-origin start stores only a date and fixed aggregate event", async () => {
  const {env, writes, rows} = setup();
  const response = await handleFunnelStart(req({headers: {"cf-connecting-ip":"203.0.113.42", "user-agent":"sensitive-marker", cookie:"ignored=untrusted"}}), env);
  assert.equal(response.status, 204);
  assert.equal(await response.text(), "");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(rows(), [{day:today,kind:"funnel:start",calls:1}]);
  assert.deepEqual(writes, [[today, "funnel:start", 500]]);
});
test("Cloudflare empty POST body stream with content-length 0 is accepted", async () => {
  const {env, rows} = setup();
  const empty = req({body:new Uint8Array(0),headers:{"content-length":"0"}});
  assert.notEqual(empty.body,null);
  assert.equal((await handleFunnelStart(empty,env)).status,204);
  assert.equal((await handleFunnelStart(req({body:"x",headers:{"content-length":"0"}}),env)).status,400);
  assert.deepEqual(rows(), [{day:today,kind:"funnel:start",calls:1}]);
});
test("start cannot choose event, include identifiers, or use cross-origin requests", async () => {
  const {env, rows} = setup();
  for (const [request,status] of [
    [req({method:"GET"}),405],
    [req({headers:{origin:"https://third-party.invalid"}}),403],
    [req({headers:{"sec-fetch-site":"cross-site"}}),403],
    [req({body:JSON.stringify({event:"inquiry",id:"private"})}),400],
    [req({body:""}),400],
    [req({}, "?event=inquiry"),400],
    [req({headers:{"content-length":"123"}}),400],
  ]) assert.equal((await handleFunnelStart(request,env)).status,status);
  assert.deepEqual(rows(),[]);
});
test("atomic daily caps preserve both counters and the existing quotas", async () => {
  const {env, rows, db} = setup();
  db.prepare("INSERT INTO daily_quota(day,kind,calls) VALUES (?,?,?)").run("2026-12-24","ai",7);
  const now = new Date("2026-12-24T11:00:00Z");
  const next = new Date("2026-12-25T00:01:00Z");
  const counter = (event) => recordFunnel(env, event, {now});
  const all = await Promise.all(Array.from({length:505}, () => counter("start")));
  assert.equal(all.filter(Boolean).length,500);
  for(const event of ["result_live","result_fallback","inquiry"]) {
    const hits = await Promise.all(Array.from({length:32}, () => counter(event)));
    assert.equal(hits.filter(Boolean).length,30);
  }
  assert.equal(await recordFunnel(env,"start",{now:next}),true);
  assert.equal(await counter("lead"),false);
  assert.equal(await counter("constructor"),false);
  assert.deepEqual(rows(), [
    {day:"2026-12-24",kind:"ai",calls:7},
    {day:"2026-12-24",kind:"funnel:inquiry",calls:30},
    {day:"2026-12-24",kind:"funnel:result_fallback",calls:30},
    {day:"2026-12-24",kind:"funnel:result_live",calls:30},
    {day:"2026-12-24",kind:"funnel:start",calls:500},
    {day:"2026-12-25",kind:"funnel:start",calls:1},
  ]);
});
test("analytics disabled for private sandbox and demo, DB failures never escape", async () => {
  const {env, rows} = setup();
  assert.equal((await handleFunnelStart(req(),env,true)).status,204);
  assert.equal(await recordFunnel(env,"inquiry",{privateAccess:true}),false);
  assert.equal(await recordFunnel({...env,ENABLE_LIVE:"false"},"result_live"),false);
  assert.deepEqual(rows(),[]);
  const broken={ENABLE_LIVE:"true",LEADS:{prepare(){throw Error("unavailable")}}};
  assert.equal(await recordFunnel(broken,"result_live"),false);
  assert.equal((await handleFunnelStart(req(),broken)).status,204);
});
