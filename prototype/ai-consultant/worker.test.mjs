import test from "node:test";
import assert from "node:assert/strict";
import {
  handle,
  publicUrl,
  publicIPv4,
  validateInput,
  estimate,
  extractEvidence,
  publicSiteEvidence,
} from "./worker.mjs";
const input = {
  url: "https://example.com/",
  type: "website",
  goal: ["leads"],
  features: ["portfolio"],
  business: "Interior studio for homeowners",
  languages: "en",
  budget: "unknown",
  deadline: "flex",
};
const req = (path, body, origin = "https://preview.example.com") =>
  new Request("https://preview.example.com" + path, {
    method: "POST",
    headers: {
      origin,
      "content-type": "application/json",
      "cf-connecting-ip": "203.0.113.42",
    },
    body: JSON.stringify(body),
  });
const payload = {
  input,
  lang: "en",
  token: "test",
  leadId: "c4862328-bbf8-4b6d-90a0-4b493734bad7",
};
const fakeAI = {
  async run(model, args) {
    assert.equal(model, "@cf/google/gemma-4-26b-a4b-it");
    assert.ok(!args.messages[1].content.includes("secret@example.com"));
    return {
      response: JSON.stringify({
        direction: "A clear business website for the interior studio with a contact CTA and portfolio.",
        steps: ["Offer","Projects","Quote form","Measurement"].map(title=>({title,detail:"Show interior design work and a concrete next step for homeowners."})),
        clarification:"Decide which interior design services need separate quotation forms.",
      }),
    };
  },
};
function env({ action = "analyze", quota = true, crawler = null } = {}) {
  const inserts = [];
  let calls = 0;
  return [
    {
      ENABLE_LIVE: "true",
      TURNSTILE_SITE_KEY: "demo",
      TURNSTILE_SECRET_KEY: "secret",
      RATE_LIMIT_SECRET: "long-demo-secret-not-for-production-12345",
      AI: {
        run: async (...a) => {
          calls++;
          return fakeAI.run(...a);
        },
      },
      LEADS: {
        prepare(sql) {
          return {
            bind(...args) {
              return {
                async first() {
                  if(sql.startsWith("SELECT id,name,email,lang,input_json,proposal_json,email_attempts FROM leads")){
                    const insert=inserts.find(([q,a])=>q.includes("INSERT INTO leads") && a[0]===args[0]);
                    if(!insert) return null;
                    const a=insert[1];
                    return {id:a[0],name:a[2],email:a[3],lang:a[4],input_json:a[5],proposal_json:a[6],email_attempts:1};
                  }
                  return null;
                },
                async run() {
                  inserts.push([sql, args]);
                  return { meta: { changes: quota ? 1 : 0 } };
                },
              };
            },
          };
        },
      },
      PUBLIC_CRAWLER: crawler,
    },
    async (url) => {
      assert.match(url, /siteverify/);
      return Response.json({
        success: true,
        action,
        hostname: "preview.example.com",
      });
    },
    inserts,
    () => calls,
  ];
}
test("demo endpoint and unconfigured operations fail closed", async () => {
  const r = await handle(
    new Request("https://preview.example.com/api/config"),
    {},
  );
  assert.deepEqual(await r.json(), { mode: "demo" });
  assert.equal((await handle(req("/api/analyze", payload), {})).status, 503);
});
test("public URL guards reject dangerous schemes, credentials, private literals, ports and names", () => {
  for (const u of [
    "http://example.com",
    "https://user:pw@example.com",
    "https://127.0.0.1",
    "https://[::1]",
    "https://test.internal",
    "https://127.1",
    "https://example.com:8443",
    "https://localhost",
    "https://thing.local",
  ])
    assert.throws(() => publicUrl(u), u);
  assert.equal(
    publicUrl("https://example.com/?token=secret#x").href,
    "https://example.com/",
  );
  assert.equal(publicIPv4("8.8.8.8"), true);
  for (const ip of [
    "127.0.0.1",
    "10.2.3.4",
    "192.168.0.1",
    "172.16.0.1",
    "169.254.169.254",
    "100.64.0.1",
    "192.0.2.1",
    "0.0.0.0",
  ])
    assert.equal(publicIPv4(ip), false, ip);
});
test("input enums strictly validated; customer budget has no effect on estimate", () => {
  const v = validateInput(input);
  assert.equal(v.url, input.url);
  assert.equal(estimate(v), estimate({ ...v, budget: "8plus" }));
  assert.throws(() => validateInput({ ...input, goal: ["not-allowed"] }));
  assert.equal(validateInput({ ...input, business: "x" }).business, "x");
  assert.throws(() => validateInput({ ...input, business: "x".repeat(801) }));
  assert.throws(() => validateInput({ ...input, business: 123 }));
  assert.deepEqual(validateInput({ type:"website" }), {business:"",url:"",type:"website",goal:[],features:[],languages:"unknown",budget:"unknown",deadline:"unknown",scopeQuestion:"website",scopeAnswer:""});
});
test("same origin and verification required", async () => {
  const [e, f] = env({ action: "lead" });
  assert.equal(
    (await handle(req("/api/analyze", payload, "https://other.example"), e, f))
      .status,
    403,
  );
  assert.equal((await handle(req("/api/analyze", payload), e, f)).status, 403);
});
test("AI uses structured data, no crawler no website claim; exact quota before model", async () => {
  const [e, f, i, calls] = env();
  const r = await handle(req("/api/analyze", payload), e, f);
  assert.equal(r.status, 200);
  const v = await r.json();
  assert.equal(v.mode, "live");
  assert.equal(v.reviewed, false);
  assert.match(v.findings[0].evidence, /not verified/);
  assert.equal(calls(), 1);
  assert.equal(i[0][1][2], 5);
  assert.equal(i[1][1][2], 5);
  assert.equal(i[2][1][2], 30);
  assert.doesNotMatch(JSON.stringify(i), /203\.0\.113\.42/);
});
test("quota denies without AI", async () => {
  const [e, f, i, calls] = env({ quota: false });
  assert.equal((await handle(req("/api/analyze", payload), e, f)).status, 429);
  assert.equal(calls(), 0);
});
test("optional reviewed crawler extracts verifiable metadata", async () => {
  const crawler = {
    async fetch(r) {
      assert.equal(new URL(r.url).hostname, "crawler.invalid");
      return new Response(
        '<title>Real Example</title><h1>Hi</h1><meta name="description" content="a">',
      );
    },
  };
  const [e, f] = env({ crawler });
  const r = await handle(req("/api/analyze", payload), e, f);
  const v = await r.json();
  assert.equal(v.reviewed, true);
  assert.match(v.findings[0].evidence, /Real Example/);
  assert.equal(extractEvidence("<p>nothing</p>", "en").length, 2);
});
test("lead not stored without consent; approved lead store does not invoke AI", async () => {
  const [e, f, inserts, calls] = env({ action: "lead" });
  const c = { name: "Demo", email: "secret@example.com", consent: false };
  assert.equal(
    (await handle(req("/api/lead", { ...payload, contact: c }), e, f)).status,
    400,
  );
  assert.equal(inserts.length, 0);
  const r = await handle(
    req("/api/lead", {
      ...payload,
      contact: { ...c, consent: true },
      proposal: {
        direction: "Scope",
        price: "1 €",
        findings: [],
      },
    }),
    e,
    f,
  );
  assert.equal(r.status, 200);
  assert.equal((await r.json()).accepted, true);
  assert.match(inserts[1][0], /INSERT INTO leads/);
  assert.equal(calls(), 0);
  assert.match(inserts[1][1][6], /unverified/);
  assert.doesNotMatch(inserts[1][1][6], /"price":"1 €/);
});

test("email notification only after durable lead, fixed recipient, and provider receipt", async () => {
  const [e, , inserts, calls] = env({ action: "lead" });
  e.RESEND_API_KEY = "fake";
  e.INQUIRY_FROM = "contact@example.com";
  let email = 0;
  const network = async (url, options) => {
    if (url.includes("siteverify"))
      return Response.json({
        success: true,
        action: "lead",
        hostname: "preview.example.com",
      });
    assert.equal(url, "https://api.resend.com/emails");
    assert.ok(inserts.some(([q]) => q.includes("INSERT INTO leads")));
    const b = JSON.parse(options.body);
    assert.deepEqual(b.to, ["libic.oliver@gmail.com"]);
    assert.equal(b.reply_to, "demo@example.com");
    assert.equal(options.headers["Idempotency-Key"], payload.leadId);
    email++;
    return Response.json({ id: "mock-receipt" });
  };
  const r = await handle(
    req("/api/lead", {
      ...payload,
      contact: { name: "Demo", email: "demo@example.com", consent: true },
    }),
    e,
    network,
  );
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), {
    accepted: true,
    emailStatus: "provider_accepted",
  });
  assert.equal(email, 1);
  assert.equal(calls(), 0);
  assert.ok(inserts.some(([q]) => q.includes("email_delivery_state='sending'")));
  assert.ok(inserts.some(([q]) => q.includes("UPDATE leads SET email_delivery_state=?,email_status=?")));
});
test("mail provider failure keeps durable lead with pending status", async () => {
  const [e, , inserts] = env({ action: "lead" });
  e.RESEND_API_KEY = "fake";
  e.INQUIRY_FROM = "contact@example.com";
  const network = async (url) =>
    url.includes("siteverify")
      ? Response.json({
          success: true,
          action: "lead",
          hostname: "preview.example.com",
        })
      : new Response("error", { status: 503 });
  const r = await handle(
    req("/api/lead", {
      ...payload,
      contact: { name: "Demo", email: "demo@example.com", consent: true },
    }),
    e,
    network,
  );
  assert.deepEqual(await r.json(), { accepted: true, emailStatus: "pending" });
  assert.ok(inserts.some(([q]) => q.includes("INSERT INTO leads")));
});

test("sixth request from one IP is blocked even with different domains", async () => {
  const [e, f, , calls] = env();
  const counters = new Map();
  e.LEADS = {
    prepare() {
      return {
        bind(day, kind, max) {
          return {
            async run() {
              const key = day + kind;
              const n = counters.get(key) || 0;
              if (n >= max) return { meta: { changes: 0 } };
              counters.set(key, n + 1);
              return { meta: { changes: 1 } };
            },
          };
        },
      };
    },
  };
  for (let i = 0; i < 5; i++) {
    const r = await handle(
      req("/api/analyze", {
        ...payload,
        input: { ...input, url: `https://site${i}.example.com/` },
      }),
      e,
      f,
    );
    assert.equal(r.status, 200);
  }
  const r = await handle(
    req("/api/analyze", {
      ...payload,
      input: { ...input, url: "https://different.example.com" },
    }),
    e,
    f,
  );
  assert.equal(r.status, 429);
  assert.equal(calls(), 5);
});

test("sandbox fixed review fetches only approved public roots, no redirects or credentials", async () => {
  const [e, f] = env();
  e.SANDBOX_FIXED_REVIEW = "true";
  let visits = 0;
  const network = async (url, opts) => {
    if (url.includes("siteverify")) return f(url);
    visits++;
    assert.equal(url, "https://example.com/");
    assert.equal(opts.redirect, "manual");
    assert.deepEqual(opts.headers, { accept: "text/html" });
    return new Response("<title>Example Domain</title><h1>Example</h1>", {
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  };
  let r = await handle(req("/api/analyze", payload), e, network);
  assert.equal((await r.json()).reviewed, true);
  for (const url of [
    "https://example.com/secret",
    "https://unapproved.example/",
    "https://oliverlibic.dev/path",
  ]) {
    r = await handle(
      req("/api/analyze", { ...payload, input: { ...input, url } }),
      e,
      network,
    );
    assert.equal((await r.json()).reviewed, false);
  }
  assert.equal(visits, 1);
});

test("sandbox review refuses redirect and false HTML", async () => {
  const [e, f] = env();
  e.SANDBOX_FIXED_REVIEW = "true";
  for (const response of [
    () =>
      new Response("", {
        status: 302,
        headers: { location: "http://127.0.0.1/" },
      }),
    () =>
      new Response("<title>Fake</title>", {
        headers: { "content-type": "application/json" },
      }),
  ]) {
    const r = await handle(req("/api/analyze", payload), e, (url) =>
      url.includes("siteverify") ? f(url) : response(),
    );
    assert.equal((await r.json()).reviewed, false);
  }
});

test("native email sends after insert to fixed recipient without fallback double send", async () => {
  const [e, f, inserts] = env({ action: "lead" });
  e.INQUIRY_FROM = "contact@example.com";
  e.RESEND_API_KEY = "unused";
  let emails = 0;
  e.EMAIL = {
    async send(msg) {
      assert.ok(inserts.some(([q]) => q.includes("INSERT INTO leads")));
      assert.equal(msg.to, "libic.oliver@gmail.com");
      assert.equal(msg.replyTo, "demo@example.com");
      emails++;
      return { messageId: "native-test-receipt" };
    },
  };
  const r = await handle(
    req("/api/lead", {
      ...payload,
      contact: { name: "Test", email: "demo@example.com", consent: true },
    }),
    e,
    f,
  );
  assert.equal((await r.json()).emailStatus, "provider_accepted");
  assert.equal(emails, 1);
});

test("Only explicit private wrapper can opt out of public Turnstile verification", async () => {
  const [e, f] = env();
  delete e.TURNSTILE_SITE_KEY;
  delete e.TURNSTILE_SECRET_KEY;
  const r = await handle(req("/api/analyze", {...payload,token:"private-sandbox"}),e,f);
  assert.equal(r.status,503);
  const privateR = await handle(req("/api/analyze", {...payload,token:"private-sandbox"}),e,f,true);
  assert.equal(privateR.status,200);
  assert.equal((await privateR.json()).mode,"live");
});


test("public review uses one clean homepage HTTPS fetch unless a safe same-site redirect is necessary", async () => {
  let calls = 0;
  const result = await publicSiteEvidence("https://example.org/account?token=hidden#frag", "en", async (url,opt) => {
    calls++;
    assert.equal(url, "https://example.org/");
    assert.equal(opt.method,"GET");
    assert.equal(opt.redirect,"manual");
    assert.deepEqual(opt.headers,{accept:"text/html"});
    return new Response("<html><title>Example</title><h1>Hello</h1></html>",{headers:{"content-type":"text/html"}});
  });
  assert.equal(calls,1);
  assert.match(JSON.stringify(result),/Example/);
  assert.equal(await publicSiteEvidence("https://example.org/","en",async ()=>new Response(null,{status:302,headers:{location:"https://127.0.0.1/"}})),null);
  await assert.rejects(publicSiteEvidence("https://127.0.0.1/","en",async()=>assert.fail("private literal must not fetch")));
  assert.equal(await publicSiteEvidence("https://ai.oliverlibic.dev/","en",async()=>assert.fail("self-loop must not fetch")),null);
  assert.equal(await publicSiteEvidence("https://oliverlibic.dev/","en",async()=>assert.fail("same-zone must not fetch")),null);
});
test("skipped supplementary answers can generate a scope and submit a validated lead without a visual mockup", async () => {
  const [a, af] = env({ action: "analyze" });
  const sparse = { ...payload, input: {type:"website",business:"",goal:[],features:[],languages:"unknown",budget:"unknown",deadline:"unknown"} };
  const response = await handle(req("/api/analyze", sparse), a, af);
  assert.equal(response.status, 200);
  const proposal = await response.json();
  assert.ok(proposal.direction);
  assert.equal("hero" in proposal, false);
  assert.equal("tagline" in proposal, false);
  const [l, lf, inserts] = env({ action:"lead" });
  const received = await handle(req("/api/lead", {...sparse,proposal,contact:{name:"Demo",email:"demo@example.com",consent:true}}), l, lf);
  assert.equal(received.status, 200);
  assert.equal((await received.json()).accepted, true);
  assert.match(inserts[1][1][6], /unverified/);
  assert.doesNotMatch(inserts[1][1][6], /"hero"|"tagline"/);
});
test("AI returns structured actionable steps and saves only the bounded client snapshot", async () => {
  const [e,f] = env();
  e.AI.run = async (model,args) => {
    assert.equal(args.response_format.json_schema.properties.steps.minItems,4);
    assert.match(args.messages[1].content,/"websiteReviewed":false/);
    const steps = ["Category filters","Product variants","Guest checkout","Order workflow"].map(title=>({title,detail:"Use concrete fields and measure completion of the customer journey."}));
    return {response:JSON.stringify({direction:"An online store organized around the catalog and a short checkout.",steps,clarification:"Confirm which products have different variants and stock availability."})};
  };
  const result = await handle(req("/api/analyze",{...payload,input:{...input,type:"shop"}}),e,f);
  const x = await result.json();
  assert.equal(x.steps.length,4);
  assert.equal(x.steps[2].title,"Guest checkout");
  assert.equal(x.reviewed,false);
  const [l,lf,ins] = env({action:"lead"});
  await handle(req("/api/lead",{...payload,proposal:x,contact:{name:"Demo",email:"demo@example.com",consent:true}}),l,lf);
  assert.equal(JSON.parse(ins[1][1][6]).steps.length,4);
});
test("bad model output is explicitly fallback, structured object accepted", async()=>{
 const [e,f]=env();e.AI.run=async()=>({response:"Generic marketing pitch"});
 const r=await handle(req("/api/analyze",payload),e,f);
 assert.equal((await r.json()).mode,"fallback");
 const [good,gf]=env(); good.AI.run=async()=>({response:{direction:"A practical site for the interior studio with a dedicated project inquiry form.",steps:["Portfolio","Services","Brief","Tracking"].map(title=>({title,detail:"Describe the studio's project process and add a concrete inquiry action."})),clarification:"Which room categories should be offered first?"}});
 const ok=await handle(req("/api/analyze",payload),good,gf);
 assert.equal((await ok.json()).mode,"live");
});
test("homepage evidence captures real headings and navigation, not script or contacts",()=>{
 const e=extractEvidence('<title>Studio</title><script><h1>Ignore me</h1></script><meta name="description" content="Custom interiors"><header><nav><a>Kitchen design</a><a>test@example.com</a></nav></header><h1>Oak kitchens</h1><h2>Walk-in wardrobes</h2>','en');
 const v=JSON.stringify(e);assert.match(v,/Oak kitchens/);assert.match(v,/Walk-in wardrobes/);assert.match(v,/Kitchen design/);assert.doesNotMatch(v,/Ignore me|test@example.com/);
});

test("existing redesign accepts only a URL, intent and optional note; stale new-project selections ignored", () => {
  const d=validateInput({url:"https://example.org/",reviewIntent:"design",business:"Keep references",type:"shop",features:["catalog"],goal:["sales"],languages:"en",budget:"8plus"});
  assert.equal(d.reviewIntent,"design");assert.equal(d.type,"website");assert.deepEqual(d.features,[]);assert.deepEqual(d.goal,[]);assert.equal(d.languages,"unknown");assert.equal(d.budget,"unknown");assert.equal(d.business,"Keep references");
  assert.doesNotThrow(()=>validateInput({url:"https://example.org/",reviewIntent:"review"}));
  assert.throws(()=>validateInput({reviewIntent:"design",type:"website"}));
  assert.throws(()=>validateInput({url:"https://example.org/",reviewIntent:"fake"}));
  assert.equal(estimate(d),"Po upresnení rozsahu");
});
test("same-site public root redirects are bounded and sanitize credentials, query and fragment", async () => {
  const seen=[];
  const r=await publicSiteEvidence("https://example.org/account?token=secret#frag","en",async(url,opts)=>{
    seen.push(url);assert.deepEqual(opts.headers,{accept:"text/html"});assert.equal(opts.redirect,"manual");
    return seen.length===1 ? new Response(null,{status:301,headers:{location:"https://www.example.org/sk/?session=secret#x"}}) :
       new Response("<html><title>Woodcraft</title><body><h1>Handmade oak tables</h1><p>We design custom dining furniture for local homes.</p><a href='mailto:sales@example.org'>Contact sales</a></body></html>",{headers:{"content-type":"text/html"}});
  });
  assert.deepEqual(seen,["https://example.org/","https://www.example.org/sk/"]);
  assert.ok(r.some(x=>x.kind==="strength"&&x.evidence.includes("Woodcraft")));
  assert.ok(r.some(x=>x.kind==="opportunity"&&x.title==="Mobile viewport setting"));
  assert.match(JSON.stringify(r),/custom dining furniture/);
  assert.doesNotMatch(JSON.stringify(r),/sales@example.org/);
});
test("cross-domain, action paths and challenge redirects fail closed with one fetch",async()=>{
  for(const location of ["https://evil.example.com/","https://www.example.org/admin/","http://example.org/","https://127.0.0.1/","https://www.example.org:8443/","https://user:pass@www.example.org/"]){
    let n=0;
    assert.equal(await publicSiteEvidence("https://example.org/","en",async()=>{n++;return new Response(null,{status:302,headers:{location}})}),null);assert.equal(n,1);
  }
  assert.equal(await publicSiteEvidence("https://example.org/","en",async()=>new Response("<title>Just a moment...</title>",{headers:{"content-type":"text/html","cf-mitigated":"challenge"}})),null);
});
test("large homepage returns bounded partial findings without invented missing-content defects", async()=>{
   const large="<html><title>Huge shop</title><body><h1>Products</h1><p>We make sustainable shoes.</p>"+"a".repeat(145000);
   const r=await publicSiteEvidence("https://example.org/","en",async()=>new Response(large,{headers:{"content-type":"text/html"}}));
   assert.ok(r.some(x=>x.title==="Review scope"));
   assert.ok(r.some(x=>x.evidence.includes("sustainable shoes")));
   assert.equal(r.some(x=>x.kind==="opportunity"),false);
});
test("existing flow uses real website findings, priority, optional note and exactly one AI call",async()=>{
  const [e,f,ins]=env();e.PUBLIC_REVIEW="true";let count=0;
  e.AI.run=async(model,args)=>{
    const context=JSON.parse(args.messages[1].content);
    assert.equal(context.reviewIntent,"rebuild");
    assert.equal(context.websiteReviewed,true);
    assert.match(JSON.stringify(context.websiteEvidence),/Woodcraft/);
    assert.equal(context.business,"Keep catalog");
    assert.match(args.messages[0].content,/EXISTING WEBSITE MODE/);
    count++;
    return {response:{direction:"Keep Woodcraft’s existing catalog and case photos when rebuilding the public site.",steps:["Keep catalog","Improve categories","Preserve URLs","Measure inquiries"].map(title=>({title,detail:"Use the observed catalog language and confirm the requirements with the owner."})),clarification:"Which pages must retain their current URLs?"}};
  };
  const network=async(url,opt)=>url.includes("siteverify")?f(url,opt):new Response("<html><title>Woodcraft</title><body><h1>Custom oak furniture</h1><p>Catalog of handmade tables.</p></body></html>",{headers:{"content-type":"text/html"}});
  const v=await (await handle(req("/api/analyze",{...payload,input:{url:"https://example.org/",reviewIntent:"rebuild",business:"Keep catalog"}}),e,network)).json();
  assert.equal(v.reviewed,true);assert.equal(v.mode,"live");assert.equal(count,1);assert.equal(v.steps.length,4);
  assert.equal(ins[0][1][2],5); assert.equal(ins[2][1][2],30);
});

test("HTML entities are decoded before contact redaction and social labels are not contact actions",()=>{const r=extractEvidence('<html><title>Wood&#8211;Craft</title><body><h1>Oak &amp; ash</h1><p>Dates 5.12.2026 – 6.3.2027, email info&#64;example&#46;org, phone 0901 797 970.</p><a href="mailto:info@example.org">info&#64;example&#46;org</a><a href="/facebook">Facebook</a></body></html>',"en");const j=JSON.stringify(r);assert.match(j,/Wood–Craft/);assert.match(j,/5.12.2026/);assert.doesNotMatch(j,/info@example.org|0901 797 970|Facebook|&#64;/);assert.match(j,/Email/);});

test("public crawl samples up to four distinct public content groups, never action URLs",async()=>{
 const paths=[];
 const root='<title>Furniture studio</title><body><h1>Oak furniture</h1>'+[
 '/services','/products','/portfolio','/about','/contact','/products/logout','/products/delete','/products?token=hidden','/products/private','/products/%2Fadmin','/products/file.pdf','https://outside.example/products','/products/12345','/products#secret','/products/checkout','/products/subscribe','/products/%2E%2E/admin'
 ].map(x=>'<a href="'+x+'">Read more</a>').join('')+'<a data-href="/pricing">Not a visible link</a></body>';
 const r=await publicSiteEvidence("https://example.org/","en",async(url,opts)=>{
   const path=new URL(url).pathname;paths.push(path);
   assert.equal(new URL(url).origin,"https://example.org");assert.equal(opts.redirect,"manual");assert.equal(opts.method,"GET");assert.equal(new URL(url).search,"");
   if(path==="/robots.txt")return new Response("User-agent: *\nDisallow: /portfolio\n",{headers:{"content-type":"text/plain"}});
   return new Response(path==="/"?root:'<title>Page '+path+'</title><h1>Custom oak tables</h1><p>Family furniture workshop in Bratislava.</p>',{headers:{"content-type":"text/html"}});
 });
 assert.deepEqual(paths,["/","/robots.txt","/services","/products","/about"]);
 assert.match(JSON.stringify(r),/homepage and 3 public subpages/);
 assert.match(JSON.stringify(r),/custom oak tables/i);
 assert.ok(r.some(x=>x.title==="Subpage: /products"));assert.ok(!r.some(x=>x.title==="Subpage: /portfolio"));
});
test("public crawl never follows subpage redirects or challenges; failures do not erase homepage",async()=>{
 const seen=[];
 const r=await publicSiteEvidence("https://example.org/","sk",async(url)=>{
  const path=new URL(url).pathname;seen.push(path);
  if(path==="/robots.txt")return new Response(null,{status:404});
  if(path==="/services")return new Response(null,{status:302,headers:{location:"https://evil.example/"}});
  if(path==="/products")return new Response("<title>Just a moment</title>",{headers:{"content-type":"text/html","cf-mitigated":"challenge"}});
  return new Response('<title>Headline</title><a href="/services">Služby</a><a href="/products">Produkty</a>',{headers:{"content-type":"text/html"}});
 });
 assert.deepEqual(seen,["/","/robots.txt","/services","/products"]);
 assert.match(JSON.stringify(r),/0 verejných podstránok/);
 assert.match(JSON.stringify(r),/Headline/);
});
test("all optional pages are skipped if robots refuses or disallows them",async()=>{
 for(const robots of [()=>new Response(null,{status:403}),()=>new Response("User-agent: *\nDisallow: /\n",{headers:{"content-type":"text/plain"}})]){
  let count=0;
  const r=await publicSiteEvidence("https://example.org/","en",async(url)=>{
   count++;return url.endsWith("/robots.txt")?robots():new Response('<title>Home</title><a href="/services">Services</a>',{headers:{"content-type":"text/html"}});
  });
  assert.equal(count,2);assert.match(JSON.stringify(r),/homepage and 0 public subpages/);
 }
});

test("production multipage fetch is explicitly opted in by verified paid release config",async()=>{
 for(const enabled of [false,true]){
  const [e,f]=env();e.PUBLIC_REVIEW="true";if(enabled)e.PAID_MULTIPAGE_REVIEW="true";
  const urls=[];
  const network=async(url,opt)=>{
   if(url.includes("siteverify"))return f(url,opt);
   urls.push(new URL(url).pathname);
   if(url.endsWith("/robots.txt"))return new Response(null,{status:404});
   return new Response('<title>Oak studio</title><h1>Handmade oak tables</h1><a href="/services">Services</a>',{headers:{"content-type":"text/html"}});
  };
  const r=await handle(req("/api/analyze",{...payload,input:{url:"https://example.org/",reviewIntent:"review"}}),e,network);
  const j=await r.json();assert.equal(j.mode,"live");assert.deepEqual(urls,enabled?["/","/robots.txt","/services"]:["/"]);
 }
});
