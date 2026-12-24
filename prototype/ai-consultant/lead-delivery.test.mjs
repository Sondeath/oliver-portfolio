import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {attemptLeadDelivery,classifyNativeError,retryOneLead,MAX_ATTEMPTS} from "./lead-delivery.mjs";
import {runLeadRetry,handle} from "./worker.mjs";
const now=Date.parse("2026-12-24T11:00:00Z");
const iso=n=>new Date(n).toISOString();
const schema=readFileSync(new URL("./schema.sql",import.meta.url),"utf8");
const migration=readFileSync(new URL("./migrations/001_lead_delivery.sql",import.meta.url),"utf8");
const fixtureInput={type:"website",business:"Fictitious test business",goal:[],features:[],languages:"unknown",budget:"unknown",deadline:"unknown"};
const makeDb=(setup=schema,failFinish=false)=>{
  const sql=new DatabaseSync(":memory:");sql.exec(setup);
  const db={
    prepare(query){
      return {bind(...args){const stmt=sql.prepare(query);return {
        async first(){return stmt.get(...args)??null},
        async run(){
          if(failFinish && query.startsWith("UPDATE leads SET email_delivery_state=?,email_status=?"))throw Error("synthetic write failure");
          return {meta:{changes:stmt.run(...args).changes}};
        },
      }}};
    },
  };
  return {sql,db};
};
function seed(sql,id="lead1",state="queued",due=now){
  sql.prepare("INSERT INTO leads(id,created_at,name,email,lang,input_json,proposal_json,consent,email_status,email_delivery_state,email_next_attempt_at) VALUES (?,?,?,?,?,?,?,1,?,?,?)")
    .run(id,iso(now),"Synthetic","demo@example.invalid","en",JSON.stringify(fixtureInput),"null","pending",state,iso(due));
}
const status=(sql,id="lead1")=>sql.prepare("SELECT email_delivery_state AS state,email_status AS status,email_attempts AS attempts,email_next_attempt_at AS due,email_failure_code AS failure,email_provider_message_id AS receipt FROM leads WHERE id=?").get(id);
const accepted=async()=>({outcome:"accepted",receipt:"synthetic-receipt"});
test("fresh schema and additive migration leave historical rows legacy and unattemptable",async()=>{
  const old="CREATE TABLE leads(id TEXT PRIMARY KEY,created_at TEXT NOT NULL,name TEXT NOT NULL,email TEXT NOT NULL,lang TEXT NOT NULL,input_json TEXT NOT NULL,proposal_json TEXT,consent INTEGER NOT NULL CHECK(consent=1),email_status TEXT NOT NULL DEFAULT 'pending');";
  const {sql,db}=makeDb(old);
  sql.prepare("INSERT INTO leads VALUES (?,?,?,?,?,?,?,1,'pending')").run("old",iso(now),"Synthetic","demo@example.invalid","en","{}","null");
  sql.exec(migration);
  assert.equal(status(sql,"old").state,"legacy");
  assert.equal(await retryOneLead(db,()=>assert.fail("old pending lead must never send"),now),"idle");
  seed(sql,"fresh");
  await retryOneLead(db,accepted,now);
  assert.equal(status(sql,"fresh").status,"provider_accepted");
});
test("concurrent claims plus duplicate calls cannot send one lead twice",async()=>{
  const {sql,db}=makeDb();seed(sql);
  let sends=0;
  const deliver=async()=>{
    sends++;
    assert.equal(status(sql).state,"sending");
    assert.equal(status(sql).attempts,1);
    await Promise.resolve();
    return accepted();
  };
  await Promise.all([attemptLeadDelivery(db,"lead1",deliver,now),attemptLeadDelivery(db,"lead1",deliver,now),retryOneLead(db,deliver,now)]);
  assert.equal(sends,1);assert.equal(status(sql).state,"accepted");assert.equal(status(sql).receipt,"synthetic-receipt");
  await retryOneLead(db,deliver,now+86400000);
  assert.equal(sends,1);
});
test("accepted receipt plus failed DB finish leaves stale claim review-only, never resends",async()=>{
  const {sql,db}=makeDb(schema,true);seed(sql);
  let sends=0;
  assert.equal(await attemptLeadDelivery(db,"lead1",async()=>{sends++;return accepted()},now),"provider_accepted");
  assert.equal(status(sql).state,"sending");
  assert.equal(await retryOneLead(db,()=>assert.fail("no retry while leased"),now+60000),"idle");
  assert.equal(await retryOneLead(db,()=>assert.fail("no retry after expired claim"),now+16*60000),"idle");
  assert.equal(status(sql).state,"review");assert.equal(status(sql).failure,"expired_claim_outcome_unknown");assert.equal(sends,1);
});
test("throw, missing receipt and internal error never become retry candidates",async()=>{
  const {sql,db}=makeDb();
  for(const [id,deliver] of [
    ["throw",async()=>{throw Error("synthetic timeout")}],
    ["missing",async()=>({outcome:"accepted",receipt:""})],
    ["internal",async()=>classifyNativeError({code:"E_INTERNAL_SERVER_ERROR"})],
    ["smtp",async()=>classifyNativeError({code:"E_DELIVERY_FAILED"})],
  ]){seed(sql,id);await attemptLeadDelivery(db,id,deliver,now);assert.equal(status(sql,id).state,"review")}
  assert.equal(await retryOneLead(db,()=>assert.fail("review rows never resend"),now+86400000),"idle");
});
test("definitive rate limit waits 15min then may retry once; max attempts enforced",async()=>{
  const {sql,db}=makeDb();seed(sql);
  const reject=async()=>classifyNativeError({code:"E_RATE_LIMIT_EXCEEDED"});
  await attemptLeadDelivery(db,"lead1",reject,now);
  assert.equal(status(sql).state,"retry_due");assert.equal(status(sql).due,iso(now+15*60000));
  assert.equal(await retryOneLead(db,()=>assert.fail("too early"),now+14*60000),"idle");
  await retryOneLead(db,reject,now+15*60000);
  assert.equal(status(sql).attempts,2);assert.equal(status(sql).due,iso(now+75*60000));
  await retryOneLead(db,reject,now+75*60000);
  assert.equal(status(sql).attempts,MAX_ATTEMPTS);assert.equal(status(sql).state,"review");
  assert.equal(await retryOneLead(db,()=>assert.fail("attempt cap"),now+86400000),"idle");
});
test("daily-limit definitive rejection waits until the next UTC reset + buffer",async()=>{
  const {sql,db}=makeDb();seed(sql);
  await attemptLeadDelivery(db,"lead1",async()=>classifyNativeError({code:"E_DAILY_LIMIT_EXCEEDED"}),now);
  assert.equal(status(sql).due,"2026-12-25T00:15:00.000Z");
  assert.equal(await retryOneLead(db,()=>assert.fail("before reset"),now+60*60000),"idle");
  await retryOneLead(db,accepted,Date.parse("2026-12-25T00:15:00Z"));
  assert.equal(status(sql).state,"accepted");
});
test("Cron processes at most one eligible row, and production opt-in is required",async()=>{
  const {sql,db}=makeDb();seed(sql,"a");seed(sql,"b");let count=0;
  await retryOneLead(db,async()=>{count++;return accepted()},now);
  assert.equal(count,1);assert.equal(sql.prepare("SELECT count(*) AS n FROM leads WHERE email_delivery_state='accepted'").get().n,1);
  assert.equal(await runLeadRetry({ENABLE_LIVE:"true",LEADS:db,EMAIL:{send:()=>assert.fail("flag missing")},INQUIRY_FROM:"sender@example.invalid"}),"disabled");
});
test("sandbox cannot send even with a fake email binding, and stores legacy nonretryable row",async()=>{
  const {sql,db}=makeDb();
  const fake={ENABLE_LIVE:"true",AI:{},LEADS:db,EMAIL:{send:()=>assert.fail("sandbox must not email")},INQUIRY_FROM:"sender@example.invalid",RATE_LIMIT_SECRET:"test-only-32-character-long-placeholder"};
  const request=new Request("https://sandbox.example/api/lead",{method:"POST",headers:{origin:"https://sandbox.example","content-type":"application/json"},body:JSON.stringify({input:fixtureInput,lang:"en",token:"private-sandbox",contact:{name:"Synthetic",email:"demo@example.invalid",consent:true},leadId:"c4862328-bbf8-4b6d-90a0-4b493734bad7"})});
  const response=await handle(request,fake,()=>assert.fail("no provider call"),true);
  assert.equal(response.status,200);assert.deepEqual(await response.json(),{accepted:true,emailStatus:"pending"});
  assert.equal(status(sql,"c4862328-bbf8-4b6d-90a0-4b493734bad7").state,"legacy");
});

test("cron chooses the older of two indexed due states without processing both",async()=>{
  const {sql,db}=makeDb();seed(sql,"queued","queued",now);seed(sql,"retrying","retry_due",now-60000);
  let picked;
  await retryOneLead(db,async row=>{picked=row.id;return accepted()},now);
  assert.equal(picked,"retrying");
  assert.equal(status(sql,"queued").state,"queued");
  const plan=sql.prepare("EXPLAIN QUERY PLAN SELECT id,email_next_attempt_at FROM leads WHERE email_delivery_state=? AND email_next_attempt_at<=? AND email_attempts<? AND consent=1 ORDER BY email_next_attempt_at LIMIT 1").all("queued",iso(now),MAX_ATTEMPTS);
  assert.ok(plan.some(row=>row.detail.includes("INDEX leads_email_due")));
  assert.ok(plan.every(row=>!row.detail.includes("TEMP B-TREE")));
});
