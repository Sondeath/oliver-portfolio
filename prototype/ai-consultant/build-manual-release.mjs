import { readFile,writeFile,mkdtemp,rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve,dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";
import { createHash } from "node:crypto";
const here=dirname(fileURLToPath(import.meta.url));
const dir=await mkdtemp(resolve(tmpdir(),"ai-release-"));
try {
  const htmlFile=resolve(dir,"index.html");
  execFileSync(process.execPath,[resolve(here,"export-preview.mjs"),htmlFile]);
  let html=(await readFile(htmlFile,"utf8")).replace("<title>AI konzultant / Oliver Libič — prototyp</title>","<title>AI konzultant | Oliver Libič</title>");
  const script=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
  const css=html.match(/<style>([\s\S]*?)<\/style>/)[1];
  const hash=s=>"'sha256-"+createHash("sha256").update(s).digest("base64")+"'";
  const csp=["default-src 'none'","script-src "+hash(script)+" https://challenges.cloudflare.com","style-src "+hash(css)+" 'unsafe-inline'","font-src data:","img-src data: https://challenges.cloudflare.com","frame-src https://challenges.cloudflare.com","connect-src 'self' https://challenges.cloudflare.com","form-action 'none'","base-uri 'none'","frame-ancestors 'none'"].join("; ");
  const entry=resolve(dir,"entry.mjs");
  const source=`import { handle,runLeadRetry } from ${JSON.stringify(resolve(here,"worker.mjs"))};
const html=${JSON.stringify(html)},csp=${JSON.stringify(csp)};
const headers={"content-security-policy":csp,"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"no-referrer","x-robots-tag":"noindex, nofollow"};
export default {async scheduled(_event,env){await runLeadRetry(env);},async fetch(req,env){
 const url=new URL(req.url);
 if(url.hostname!=="ai.oliverlibic.dev") return new Response("Not found",{status:404});
 if(!(env.ENABLE_LIVE==="true"&&env.AI&&env.LEADS&&env.EMAIL&&env.TURNSTILE_SITE_KEY&&env.TURNSTILE_SECRET_KEY&&env.RATE_LIMIT_SECRET?.length>=32))return new Response("AI consultant is not yet available.",{status:503,headers});
 if(url.pathname.startsWith("/api/"))return handle(req,env);
 if(url.pathname!=="/"||!["GET","HEAD"].includes(req.method))return new Response("Not found",{status:404,headers});
 return new Response(req.method==="HEAD"?null:html,{headers});
}};`;
  await writeFile(entry,source);
  await build({entryPoints:[entry],bundle:true,format:"esm",outfile:resolve(here,"manual-release.bundle.mjs"),minify:true,legalComments:"none"});
}finally{await rm(dir,{recursive:true,force:true})}
