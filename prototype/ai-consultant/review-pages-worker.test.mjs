import test from "node:test";
import assert from "node:assert/strict";
import {reviewPageRequest} from "./review-pages-worker.mjs";
import {publicSiteEvidence} from "./worker.mjs";
const html=h=>new Response(h,{headers:{"content-type":"text/html"}});
test("service binding performs distinct root and four independently bounded page invocations",async()=>{
 const invocations=[],seen=[];
 const network=async(url,options)=>{
   seen.push(new URL(url).pathname);assert.equal(options.method,"GET");assert.equal(options.redirect,"manual");
   if(url.endsWith("/robots.txt"))return new Response(null,{status:404});
   if(url==="https://example.org/")return html('<title>Site</title><h1>Oak furniture</h1>'+["services","products","portfolio","contact","about"].map(p=>'<a href="/'+p+'">'+p+'</a>').join(""));
   return html('<title>Page '+new URL(url).pathname+'</title><h1>Custom oak table</h1><p>Made with natural wood.</p>');
 };
 const service={fetch(req){invocations.push(new URL(req.url).pathname);return reviewPageRequest(req,network);}};
 const findings=await publicSiteEvidence("https://example.org/","en",()=>assert.fail("caller must not fetch public pages directly"),service);
 assert.deepEqual(invocations,["/home","/page","/page","/page","/page"]);
 assert.equal(seen.length,6);assert.match(JSON.stringify(findings),/homepage and 4 public subpages/);
 assert.equal(findings.filter(x=>x.title.startsWith("Subpage:")).length,4);
});
test("internal page service rejects inappropriate route, public host, malformed inputs and unsafe destinations",async()=>{
 const req=(url,body,method="POST")=>new Request(url,{method,headers:{"content-type":"application/json"},body:method==="POST"?JSON.stringify(body):undefined});
 for(const url of ["https://example.org/page","https://review-pages.invalid/other","https://review-pages.invalid/page?x=1"]){
  const r=await reviewPageRequest(req(url,{url:"https://example.org/services",lang:"en"}),()=>assert.fail("network"));
  assert.equal(r.status,404);
 }
 for(const url of ["https://127.0.0.1/services","https://example.org/checkout","https://example.org/products/delete","https://example.org/products?token=hidden","https://oliverlibic.dev/services","http://example.org/services"]){
  const r=await reviewPageRequest(req("https://review-pages.invalid/page",{url,lang:"en"}),()=>assert.fail("network"));
  assert.equal(r.status,400);
 }
});
test("internal service unavailable yields an honest no-review result, never unrestricted fallback", async()=>{
 const result=await publicSiteEvidence("https://example.org/","en",()=>assert.fail("must not bypass service"),{async fetch(){return new Response(null,{status:503});}});
 assert.equal(result,null);
});
