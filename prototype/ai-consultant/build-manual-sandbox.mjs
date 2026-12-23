import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync, mkdtempSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { build } from "esbuild";
import { readdirSync } from "node:fs";
const here = dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(join(tmpdir(),"consultant-private-"));
try {
  const htmlPath = join(tmp,"index.html");
  execFileSync(process.execPath,[join(here,"export-preview.mjs"),htmlPath]);
  let html = readFileSync(htmlPath,"utf8");
  const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];
  const script = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
  const hash=s=>"'sha256-"+createHash("sha256").update(s).digest("base64")+"'";
  const csp=["default-src 'none'","script-src "+hash(script),"style-src "+hash(style)+" 'unsafe-inline'","font-src data:","img-src data:","connect-src 'self'","form-action 'self'","base-uri 'none'","frame-ancestors 'none'"].join("; ");
  // Build the gated homepage with real portfolio layout and copy. Its static
  // assets are fetched from the existing public portfolio, never uploaded again.
  const root = join(here,"../..");
  execFileSync(process.execPath,[join(root,"scripts/build.mjs")],{cwd:root,env:{...process.env,CONSULTANT_PREVIEW:"1",SITE_ORIGIN:"http://127.0.0.1:8790"}});
  const pages={};
  for (const [path,file] of [["/portfolio-preview/","index.html"],["/portfolio-preview/en/","en/index.html"]]) {
    let page=readFileSync(join(root,"dist",file),"utf8")
      .replace(/<link rel="preload" as="image"[^>]+>/g,"")
      .replace(/href="\/consultant\/\?lang=/g,'href="/?lang=')
      .replace(/href="\/en\/"/g,'href="/portfolio-preview/en/"')
      .replace(/href="\/"/g,'href="/portfolio-preview/"')
      .replace(/href="(\/(?!assets\/|portfolio-preview\/|\?lang=|favicon)[^"]+)"/g,'href="https://oliverlibic.dev$1"')
      .replace(/<meta name="robots"[^>]*>/,'<meta name="robots" content="noindex,nofollow">');
    page=page.replace(/[ \t]+$/gm,"");
    const pageScripts=[...page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>hash(m[1]));
    const pageStyle=hash(page.match(/<style>([\s\S]*?)<\/style>/)[1]);
    pages[path]={html:page,csp:["default-src 'none'","script-src "+pageScripts.join(" "),"style-src "+pageStyle+" 'unsafe-inline'","font-src 'self'","img-src 'self' data:","connect-src 'self'","form-action 'none'","base-uri 'none'","frame-ancestors 'none'"].join("; ")};
  }
  function paths(dir, prefix="") {
    return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?paths(join(dir,e.name),prefix+e.name+"/"):[prefix+e.name]);
  }
  const portfolio={pages,assets:["/favicon.ico","/favicon.svg",...paths(join(root,"dist/assets"),"/assets/")]};
  const entry = join(tmp,"entry.mjs");
  writeFileSync(entry,"import { makeSandbox } from "+JSON.stringify(join(here,"manual-sandbox-entry.mjs"))+"; export default makeSandbox("+JSON.stringify(html)+","+JSON.stringify(csp)+","+JSON.stringify(portfolio)+");\n");
  const target=process.argv[2];if(!target)throw Error("Choose output file");
  await build({entryPoints:[entry],bundle:true,format:"esm",outfile:target,minify:true,legalComments:"none"});
} finally {rmSync(tmp,{recursive:true,force:true});}
