import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync, mkdtempSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { build } from "esbuild";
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
  const entry = join(tmp,"entry.mjs");
  writeFileSync(entry,"import { makeSandbox } from "+JSON.stringify(join(here,"manual-sandbox-entry.mjs"))+"; export default makeSandbox("+JSON.stringify(html)+","+JSON.stringify(csp)+");\n");
  const target=process.argv[2];if(!target)throw Error("Choose output file");
  await build({entryPoints:[entry],bundle:true,format:"esm",outfile:target,minify:true,legalComments:"none"});
} finally {rmSync(tmp,{recursive:true,force:true});}
