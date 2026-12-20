import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { buildAssets, files, optimizePage, publicationOrigin } from "../scripts/build.mjs";
import { renderPage } from "../scripts/render-page.mjs";
import { routes } from "../content/routes.mjs";

const template = await readFile(new URL("../index.html", import.meta.url), "utf8");
const assets = await buildAssets();
const htmlFor = (page, lang) => optimizePage(
  renderPage(template, lang, publicationOrigin({}), { page }), page, assets,
);

test("production and branch preview use their own canonical and share-image origin", () => {
  assert.equal(publicationOrigin({}), "https://oliverlibic.dev");
  assert.equal(
    publicationOrigin({ WORKERS_CI_BRANCH: "main" }),
    "https://oliverlibic.dev",
  );
  assert.equal(
    publicationOrigin({ WORKERS_CI_BRANCH: "codex/digital-merch" }),
    "https://codex-digital-merch-oliver-portfolio.oliver-6b1.workers.dev",
  );
  assert.equal(
    publicationOrigin({ SITE_ORIGIN: "https://preview.example/" }),
    "https://preview.example",
  );
});

test("invalid metadata origins fail before publication", () => {
  for (const SITE_ORIGIN of [
    "javascript:alert(1)",
    "https://user:secret@example.com",
    "https://example.com/path",
    "https://example.com/?secret=1",
  ])
    assert.throws(() => publicationOrigin({ SITE_ORIGIN }));
});

test("the CSP authorizes the exact modules and styles emitted in both languages", () => {
  const csp = assets.headers["Content-Security-Policy"];
  const allows = (directive, value) => {
    const rule = csp.split("; ").find(item => item.startsWith(directive + " "));
    const hash = createHash("sha256").update(value).digest("base64");
    assert.ok(rule.includes("'sha256-" + hash + "'"), directive);
  };
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval/);
  for (const [page, paths] of Object.entries(routes)) {
    for (const lang of Object.keys(paths)) {
      const html = htmlFor(page, lang);
      const scripts = [...html.matchAll(/<script type="module">([^]*?)<\/script>/g)];
      assert.equal(scripts.length, 1);
      allows("script-src", scripts[0][1]);
      assert.doesNotMatch(scripts[0][1], /\bimport\s*\(/);
      assert.doesNotMatch(html, /<script src=/);
      if (page === "home") {
        allows("style-src", html.match(/<style>([^]*?)<\/style>/)[1]);
        assert.doesNotMatch(html, /rel="stylesheet"/);
        assert.match(scripts[0][1], /KHR_parallel_shader_compile/);
      } else {
        assert.match(html, /href="\/site.css"/);
        assert.match(html, /href="\/guide.css"/);
        assert.doesNotMatch(scripts[0][1], /webgl/);
      }
    }
  }
});

test("static assets are protected without opting other hosts into HSTS", () => {
  const headers = assets.headers;
  assert.ok(files.includes("_headers"));
  assert.equal(headers["Strict-Transport-Security"], "max-age=86400");
  assert.equal(headers["Cross-Origin-Opener-Policy"], "same-origin");
  assert.equal(headers["X-Frame-Options"], "DENY");
  assert.equal(headers["X-Content-Type-Options"], "nosniff");
  for (const policy of ["base-uri 'none'", "object-src 'none'", "frame-ancestors 'none'",
    "require-trusted-types-for 'script'", "trusted-types 'none'"]) {
    assert.ok(headers["Content-Security-Policy"].split("; ").includes(policy));
  }
});

test("both layers use the same image candidates for preload, hero and services", () => {
  for (const lang of ["sk", "en"]) {
    const home = htmlFor("home", lang);
    const preloads = home.match(/<link rel="preload" as="image"[^>]+>/g);
    assert.equal(preloads.length, 2);
    for (const name of ["monitor", "shirt"]) {
      const preload = preloads.find(tag => tag.includes("/" + name + "-"));
      const images = home.match(/<img\b[^>]+>/g).filter(tag => tag.includes("/hero-purple/" + name + ".webp"));
      assert.equal(images.length, 2);
      for (const image of images) {
        for (const attr of image.match(/(?:srcset|sizes)="[^"]+"/g))
          assert.ok(preload.includes("image" + attr));
      }
      if (name === "monitor") {
        assert.match(preload, /fetchpriority="high"/);
        assert.match(images[0], /fetchpriority="high"/);
        assert.doesNotMatch(images[0], /loading="lazy"/);
      }
    }
    const textures = home.match(/<img[^>]+src="\/assets\/work-liquid\/liquid-aura.webp"[^>]+>/g);
    assert.equal(textures.length, 4);
    for (const tag of textures) {
      assert.match(tag, /liquid-aura-960.webp 960w, \/assets\/work-liquid\/liquid-aura.webp 1490w/);
      assert.match(tag, /loading="lazy"/);
    }
  }
});
