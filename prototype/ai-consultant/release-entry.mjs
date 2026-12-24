import { handle,runLeadRetry } from "./worker.mjs";
const hostname = "ai.oliverlibic.dev";
const headers = {
  "content-security-policy": [
    "default-src 'self'", "base-uri 'none'", "object-src 'none'", "frame-ancestors 'none'",
    "form-action 'none'", "script-src 'self' https://challenges.cloudflare.com",
    "frame-src https://challenges.cloudflare.com", "connect-src 'self' https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline'", "font-src 'self'", "img-src 'self' data:"
  ].join("; "),
  "x-content-type-options":"nosniff", "referrer-policy":"no-referrer",
  "x-robots-tag":"noindex, nofollow",
};
export default {
  async scheduled(_event,env) { await runLeadRetry(env); },
  async fetch(req,env) {
    const url=new URL(req.url);
    if(url.hostname!==hostname) return new Response("Not found",{status:404});
    const ready=env.ENABLE_LIVE==="true"&&env.AI&&env.LEADS&&env.EMAIL&&env.TURNSTILE_SITE_KEY&&env.TURNSTILE_SECRET_KEY&&env.RATE_LIMIT_SECRET?.length>=32;
    if(!ready) return new Response("AI consultant is not yet available.",{status:503,headers:{"cache-control":"no-store",...headers}});
    if(url.pathname.startsWith("/api/")) return handle(req,env);
    if(req.method!=="GET"&&req.method!=="HEAD") return new Response("Method not allowed",{status:405});
    const response=await env.ASSETS.fetch(req);
    const h=new Headers(response.headers);
    for(const [k,v] of Object.entries(headers)) h.set(k,v);
    return new Response(response.body,{status:response.status,headers:h});
  }
};
