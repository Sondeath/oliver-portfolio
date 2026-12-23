import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderPage } from "../../scripts/render-page.mjs";
import {
  consultantPreviewEnabled,
  consultantReleaseEnabled,
  applyConsultantPreview,
} from "../../scripts/consultant-preview.mjs";
const template = await readFile(
  new URL("../../index.html", import.meta.url),
  "utf8",
);
const origin = "http://127.0.0.1:8790";
test("gated preview never enabled by production or branch origin", () => {
  assert.equal(consultantPreviewEnabled("https://oliverlibic.dev", {}), false);
  assert.equal(
    consultantPreviewEnabled("https://example.workers.dev", {}),
    false,
  );
  assert.throws(() =>
    consultantPreviewEnabled("https://oliverlibic.dev", {
      CONSULTANT_PREVIEW: "1",
    }),
  );
  assert.throws(() =>
    consultantPreviewEnabled("https://example.workers.dev", {
      CONSULTANT_PREVIEW: "1",
    }),
  );
  assert.equal(
    consultantPreviewEnabled(origin, { CONSULTANT_PREVIEW: "1" }),
    true,
  );
});
for (const lang of ["sk", "en"])
  test(`preview ${lang} CTA links, no huge email invitation, discreet direct fallback`, () => {
    const old = renderPage(template, lang, origin);
    assert.ok(old.includes("contact-invitation"));
    const html = applyConsultantPreview(old, lang);
    assert.ok(html.includes("consultant-ribbon"));
    assert.ok(html.includes("consultant-hero-card"));
    assert.ok(html.indexOf("consultant-hero-card") < html.indexOf("work-section"));
    assert.ok(html.includes("start=new"));
    assert.ok(!html.includes('class="hero-scene"'));
    assert.ok(html.includes("consultant-close"));
    assert.ok(!html.includes('class="contact-invitation"'));
    assert.ok(html.includes(`href="/consultant/?lang=${lang}"`));
    assert.match(
      html,
      /class="contact-email consultant-fallback" href="mailto:/,
    );
    assert.match(html, /service-feature--merch[\s\S]{1,140}href="mailto:/);
    assert.equal(
      (html.match(new RegExp(`/consultant/\\?lang=${lang}`, "g")) || []).length,
      9,
    );
    assert.ok(old.includes("contact-invitation"));
  });


test("production integration is opt-in and links only to dedicated AI host", () => {
  assert.equal(consultantReleaseEnabled("https://oliverlibic.dev",{}),false);
  assert.equal(consultantReleaseEnabled("https://oliverlibic.dev",{WORKERS_CI_BRANCH:"main"}),true);
  assert.equal(consultantReleaseEnabled("https://oliverlibic.dev",{WORKERS_CI_BRANCH:"prototype/ai-consultant"}),false);
  assert.throws(()=>consultantReleaseEnabled("https://wrong.example",{CONSULTANT_RELEASE:"1"}));
  assert.equal(consultantReleaseEnabled("https://oliverlibic.dev",{CONSULTANT_RELEASE:"1"}),true);
  const old=renderPage(template,"sk","https://oliverlibic.dev");
  const release=applyConsultantPreview(old,"sk","home",true);
  assert.ok(release.includes('href="https://ai.oliverlibic.dev/?lang=sk"'));
  assert.ok(!release.includes('href="/consultant/'));
  assert.ok(old.includes("contact-invitation"));
});
