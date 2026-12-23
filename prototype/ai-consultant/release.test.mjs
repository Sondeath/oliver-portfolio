import test from "node:test";
import assert from "node:assert/strict";
import worker from "./release-entry.mjs";
const host="https://ai.oliverlibic.dev";
const good={ENABLE_LIVE:"true",AI:{},LEADS:{},EMAIL:{},TURNSTILE_SITE_KEY:"site",TURNSTILE_SECRET_KEY:"secret",RATE_LIMIT_SECRET:"test-only-32-character-long-value",ASSETS:{async fetch(){return new Response("<html>test</html>",{"headers":{"content-type":"text/html"}})}}};
test("release refuses alternate host and missing live dependencies",async()=>{
 assert.equal((await worker.fetch(new Request("https://wrong.workers.dev/"),good)).status,404);
 for(const key of ["AI","LEADS","EMAIL","TURNSTILE_SITE_KEY","TURNSTILE_SECRET_KEY","RATE_LIMIT_SECRET","ENABLE_LIVE"]) {
   const env={...good};delete env[key];
   assert.equal((await worker.fetch(new Request(host+"/"),env)).status,503);
 }
});
test("release authenticates requests via hosted Turnstile configuration, not private bypass",async()=>{
 const config=await worker.fetch(new Request(host+"/api/config"),good);
 assert.deepEqual(await config.json(),{mode:"live",siteKey:"site"});
 const page=await worker.fetch(new Request(host+"/"),good);
 assert.equal(page.status,200);
 assert.match(page.headers.get("content-security-policy"),/frame-src https:\/\/challenges\.cloudflare\.com/);
 assert.equal(page.headers.get("x-robots-tag"),"noindex, nofollow");
});
