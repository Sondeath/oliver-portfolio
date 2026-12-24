import {
  mkdir,
  copyFile,
  readdir,
  rm,
  readFile,
  writeFile,
} from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { build as bundle, transform } from "esbuild";
import { renderPage } from "./render-page.mjs";
import { productionOrigin, crawlerFiles, indexNowKey } from "./seo.mjs";
import { routes, retiredPageRedirects } from "../content/routes.mjs";
import { consultantPreviewEnabled, consultantReleaseEnabled, consultantFiles, applyConsultantPreview } from "./consultant-preview.mjs";
export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const output = resolve(root, "dist");
const branchPreviewOrigin =
  "https://codex-digital-merch-oliver-portfolio.oliver-6b1.workers.dev";

export function publicationOrigin(env = process.env) {
  const value =
    env.SITE_ORIGIN ||
    (env.WORKERS_CI_BRANCH === "codex/digital-merch"
      ? branchPreviewOrigin
      : productionOrigin);
  const url = new URL(value);
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error(
      "SITE_ORIGIN must be a public HTTP(S) origin without credentials or a path",
    );
  return url.origin;
}
const localConsultantPreview = consultantPreviewEnabled(publicationOrigin());
const consultantRelease = consultantReleaseEnabled(publicationOrigin());
// Explicit publication list: reviews, source code, prompts and secrets stay private.
const styleFiles = [
  "styles.css",
  "work.css",
  "flow.css",
  "services.css",
  "process.css",
  "contact.css",
  "locale.css",
  "brand.css",
  ...((localConsultantPreview || consultantRelease) ? ["prototype/ai-consultant/portfolio-preview.css"] : []),
];
const sourceFiles = [
  ".well-known/security.txt",
  "favicon.ico",
  "favicon.svg",
  "assets/brand/main-logo-384.webp",
  "assets/brand/main-logo-768.webp",
  "assets/fonts/anton-regular.woff2",
  "assets/fonts/ANTON-OFL.txt",
  "assets/fonts/inter-regular.woff2",
  "assets/fonts/inter-medium.woff2",
  "assets/fonts/OFL.txt",
  "assets/hero-purple/monitor.webp",
  "assets/hero-purple/shirt.webp",
  "assets/hero-purple/monitor-640.webp",
  "assets/hero-purple/shirt-704.webp",
  ...["monitor", "shirt"].flatMap(name => [480, 800].map(width => `assets/hero-purple/${name}-${width}.webp`)),
  "assets/hero-purple/social-preview.jpg",
  ...(await readdir(resolve(root, "assets/projects/live")))
    .filter((name) => name.endsWith(".webp"))
    .map((name) => "assets/projects/live/" + name),
  "assets/work-liquid/liquid-aura-960.webp",
  "assets/work-liquid/liquid-aura.webp",
  "assets/work-liquid/odtlacok-o-640.webp",
  "assets/work-liquid/odtlacok-o-704.webp",
  "assets/work-liquid/odtlacok-o-800.webp",
  "assets/work-liquid/odtlacok-o-1254.webp",
  ...(await readdir(resolve(root, "assets/icons")))
    .filter((name) => name.endsWith(".svg") || name === "LICENSE")
    .map((name) => "assets/icons/" + name),
];
const pages = Object.entries(routes).flatMap(([page, paths]) => Object.entries(paths).map(([lang, path]) => ({ page, lang, file: path.slice(1) + "index.html" })));
export const files = [...sourceFiles, ...pages.map(item => item.file), "site.css", "guide.css", "robots.txt", "sitemap.xml", "llms.txt", "_redirects", "_headers",
  ...(publicationOrigin() === productionOrigin ? [indexNowKey + ".txt"] : []),
  ...(localConsultantPreview ? consultantFiles.map(file => "consultant/" + file) : [])];

const source = file => readFile(resolve(root, file), "utf8");

async function minifyStyles(files) {
  const styles = await Promise.all(files.map(source));
  // Keep the original selectors, rule order and animation calculations intact.
  const result = await transform(styles.join("\n"), {
    loader: "css", minifyWhitespace: true, charset: "utf8",
  });
  return result.code.trim();
}

async function moduleCode(entry) {
  const result = await bundle({
    entryPoints: [resolve(root, entry)], format: "esm", bundle: true,
    minify: true, write: false, charset: "utf8",
  });
  return result.outputFiles[0].text.trim();
}

// Hash exactly what is written to the HTML. Never enable arbitrary inline code.
const hash = text => "'sha256-" + createHash("sha256").update(text).digest("base64") + "'";
function securityHeaders(css, app, menu) {
  return {
    "Content-Security-Policy": [
      "default-src 'self'", "base-uri 'none'", "object-src 'none'",
      "frame-ancestors 'none'", "form-action 'none'",
      "script-src " + hash(app) + " " + hash(menu),
      "style-src 'self' " + hash(css),
      "require-trusted-types-for 'script'", "trusted-types 'none'",
    ].join("; "),
    "Strict-Transport-Security": "max-age=86400",
    "Cross-Origin-Opener-Policy": "same-origin",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
  };
}

export async function buildAssets() {
  const [css, guide, app, menu] = await Promise.all([
    minifyStyles(styleFiles), minifyStyles(["guide.css"]),
    moduleCode("app.js"), moduleCode("menu.js"),
  ]);
  return { css, guide, app, menu, headers: securityHeaders(css, app, menu) };
}

export function optimizePage(html, page, assets) {
  // Home uses all sections on first scroll. Inline one small stylesheet to
  // avoid a blocking round trip or a flash of unstyled content at deep links.
  const home = page === "home";
  if (home) html = html.replace('<link rel="stylesheet" href="/site.css" />', () => `<style>${assets.css}</style>`);
  const entry = home ? "app" : "menu";
  return html.replace(`<script src="/${entry}.js" type="module"></script>`,
    () => `<script type="module">${assets[entry]}</script>`);
}

export async function build() {
  const origin = publicationOrigin();
  // Verify the resolved absolute deletion target; never carry removed assets forward.
  if (output !== resolve(root, "dist")) throw new Error("Unsafe build output");
  await rm(output, { recursive: true, force: true });
  for (const file of sourceFiles) {
    const destination = resolve(output, file);
    if (
      !destination.startsWith(output + "/") &&
      !destination.startsWith(output + "\\")
    )
      throw new Error("Invalid output path");
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(resolve(root, file), destination);
  }
  if (localConsultantPreview) {
    for (const file of consultantFiles) {
      const dest = resolve(output, "consultant", file);
      if (!dest.startsWith(resolve(output, "consultant") + "/")) throw new Error("Unsafe preview path");
      await mkdir(dirname(dest), { recursive: true });
      const sourceFile = resolve(root, "prototype/ai-consultant/public", file);
      if (file === "index.html") await writeFile(dest, (await readFile(sourceFile, "utf8")).replace("<body>", '<body data-integrated-preview="1">'));
      else await copyFile(sourceFile, dest);
    }
  }
  const template = await source("index.html");
  const assets = await buildAssets();
  await writeFile(resolve(output, "site.css"), assets.css);
  await writeFile(resolve(output, "guide.css"), assets.guide);
  const rules = Object.entries(assets.headers).map(([name,value]) => "  " + name + ": " + value);
  await writeFile(resolve(output, "_headers"), "/*\n" + rules.join("\n") + "\n");
  for (const { page, lang, file } of pages) {
    const destination = resolve(output, file);
    await mkdir(dirname(destination), { recursive: true });
    const rendered = renderPage(template, lang, origin, { page });
    await writeFile(destination, optimizePage((localConsultantPreview || consultantRelease) ? applyConsultantPreview(rendered, lang, page, consultantRelease) : rendered, page, assets));
  }
  await writeFile(resolve(output, "_redirects"), Object.entries(retiredPageRedirects)
    .map(([path, destination]) => `${path} ${destination} 301`).join("\n") + "\n");
  const { robots, sitemap, llms } = crawlerFiles(origin);
  if (origin === productionOrigin) await writeFile(resolve(output, indexNowKey + ".txt"), indexNowKey);
  await writeFile(resolve(output, "robots.txt"), robots);
  await writeFile(resolve(output, "llms.txt"), llms);
  await writeFile(resolve(output, "sitemap.xml"), sitemap);
  return files.length;
}
if (resolve(process.argv[1] || "") === fileURLToPath(import.meta.url))
  console.log("Built " + (await build()) + " public files to " + output);
