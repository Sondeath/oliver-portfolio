import { handle } from "./worker.mjs";

// This entry can only run on the private Access-protected sandbox hostname.
// Cloudflare Access enforces the membership policy; independently verify its JWT.
const host = "oliver-ai-consultant-sandbox.oliver-6b1.workers.dev";
const issuer = "https://oliver-6b1.cloudflareaccess.com";
const audience = "7f082ae78d001856d8fe8440c1acee58bc66d1eb4e1fc42e356ab2405be081f3";
const owners = new Set(["libic.oliver@gmail.com", "oliver@becool.sk"]);
const decode = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
let keys;
let keysUntil = 0;
export async function verifySandboxAccess(req, network = fetch) {
  try {
    if (new URL(req.url).hostname !== host) return false;
    const token = req.headers.get("Cf-Access-Jwt-Assertion");
    if (!token || token.length > 20000) return false;
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const head = JSON.parse(new TextDecoder().decode(decode(parts[0])));
    const body = JSON.parse(new TextDecoder().decode(decode(parts[1])));
    const now = Math.floor(Date.now()/1000);
    if (head.alg !== "RS256" || typeof head.kid !== "string" ||
        body.iss !== issuer || !Array.isArray(body.aud) || !body.aud.includes(audience) ||
        typeof body.exp !== "number" || body.exp <= now ||
        (typeof body.nbf === "number" && body.nbf > now + 30) ||
        !owners.has(String(body.email || "").toLowerCase())) return false;
    if (!keys || Date.now() >= keysUntil || !keys.some(k => k.kid === head.kid)) {
      const res = await network(issuer + "/cdn-cgi/access/certs", {redirect:"error",signal:AbortSignal.timeout(5000)});
      if (!res.ok) return false;
      const data = await res.json();
      if (!Array.isArray(data.keys)) return false;
      keys = data.keys;
      keysUntil = Date.now()+300000;
    }
    const jwk = keys.find(k => k.kid === head.kid);
    if (!jwk || jwk.kty !== "RSA") return false;
    const key = await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,decode(parts[2]),new TextEncoder().encode(parts[0]+"."+parts[1]));
  } catch { return false; }
}

export function makeSandbox(html, csp, portfolio = null) {
  return {async fetch(req, env) {
    if (!(await verifySandboxAccess(req))) return new Response("Private sandbox. Authentication required.",{status:403,headers:{"cache-control":"no-store"}});
    const p = new URL(req.url).pathname;
    const qaModel = new URL(req.url).searchParams.get("qa_model");
    const privateEnv = {...env, ENABLE_LIVE:"true",SANDBOX_FIXED_REVIEW:"true",QA_MODEL:qaModel==="glm"?"glm":qaModel==="gpt"?"gpt":"gemma",EMAIL:undefined,RESEND_API_KEY:undefined,INQUIRY_FROM:"ai@ai-mail.oliverlibic.dev"};
    if (p.startsWith("/api/")) return handle(req,privateEnv,fetch,true);
    if (req.method==="GET" && portfolio) {
      const home = portfolio.pages[p];
      if (home) return new Response(home.html,{headers:{
        "content-type":"text/html; charset=utf-8", "content-security-policy":home.csp,
        "cache-control":"no-store", "x-content-type-options":"nosniff",
        "x-robots-tag":"noindex, nofollow","referrer-policy":"no-referrer"
      }});
      // Exact published static asset path allowlist; never forward cookies, URL
      // parameters or Access headers, and never follow a redirect.
      if (portfolio.assets.includes(p)) {
        const res = await fetch("https://oliverlibic.dev"+p,{method:"GET",redirect:"error",signal:AbortSignal.timeout(6000)});
        if (!res.ok) return new Response("Asset unavailable",{status:404});
        return new Response(res.body,{headers:{
          "content-type":res.headers.get("content-type")||"application/octet-stream",
          "cache-control":"private, max-age=300","x-content-type-options":"nosniff"
        }});
      }
    }
    if (p!=="/" || req.method!=="GET") return new Response("Not found",{status:404});
    return new Response(html,{headers:{
      "content-type":"text/html; charset=utf-8",
      "content-security-policy":csp,
      "cache-control":"no-store",
      "x-content-type-options":"nosniff",
      "x-robots-tag":"noindex, nofollow",
      "referrer-policy":"no-referrer"
    }});
  }};
}
