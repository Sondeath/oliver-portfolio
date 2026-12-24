import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderPage } from "../scripts/render-page.mjs";
import { applyConsultantPreview } from "../scripts/consultant-preview.mjs";
const template = await readFile(new URL("../index.html", import.meta.url), "utf8");
test("consultant studio typography preserves headings, project links, and both AI paths", () => {
  for (const lang of ["sk", "en"]) {
    const original = renderPage(template, lang, "https://oliverlibic.dev", { page: "home" });
    const html = applyConsultantPreview(original, lang, "home", true);
    assert.match(html, lang === "sk" ? /class="hero-line">Zanechajte<\/span>/ : /class="hero-line">Make your<\/span>/);
    assert.match(html, lang === "sk" ? /<h3>Weby a e-shopy<span/ : /<h3>Websites [^<]+<span/);
    for (const id of ["work-title", "services-title", "process-title", "ai-hero-title", "contact-title"])
      assert.equal((html.match(new RegExp('id="' + id + '"', "g")) || []).length, 1);
    assert.ok(html.includes('https://ai.oliverlibic.dev/?lang=' + lang + '&amp;start=new'));
    assert.ok(html.includes('https://bratislavamarathon.sk/'));
    assert.ok(html.includes('mailto:libic.oliver@gmail.com'));
  }
});
