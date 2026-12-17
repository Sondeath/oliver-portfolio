import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { routes } from "../content/routes.mjs";
import { productionOrigin, indexNowKey } from "./seo.mjs";

// Explicit post-deployment action. Never run from builds or on an incoming request.
export function notification(paths) {
  const allowed = new Set(Object.values(routes).flatMap(Object.values));
  if (!paths.length || paths.some(path => !allowed.has(path))) {
    throw new Error("Provide changed canonical paths only, e.g. npm run indexnow -- /o-mne/ /en/about/");
  }
  return {
    host: new URL(productionOrigin).hostname,
    key: indexNowKey,
    urlList: [...new Set(paths)].map(path => productionOrigin + path),
  };
}

async function publicText(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: "error" });
  if (response.status !== 200 || /noindex/i.test(response.headers.get("x-robots-tag") ?? "")) {
    throw new Error("URL is not ready for submission: " + url);
  }
  return response.text();
}

async function submit(paths) {
  const body = notification(paths);
  const proof = await publicText(productionOrigin + "/" + indexNowKey + ".txt");
  if (proof.trim() !== indexNowKey) throw new Error("IndexNow verification file is not live");
  for (const url of body.urlList) {
    const local = new URL("../dist" + new URL(url).pathname + "index.html", import.meta.url);
    const published = await publicText(url);
    if (published !== await readFile(local, "utf8") || !published.includes('rel="canonical" href="' + url + '"')
      || /noindex/i.test(published)) {
      throw new Error("Verify the current production build before submitting " + url);
    }
  }
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body), signal: AbortSignal.timeout(20000), redirect: "error",
  });
  if (![200, 202].includes(response.status)) throw new Error("IndexNow HTTP " + response.status);
  console.log("IndexNow HTTP", response.status, "submitted", body.urlList.length, "URLs");
}

if (resolve(process.argv[1] || "") === fileURLToPath(import.meta.url)) {
  await submit(process.argv.slice(2));
}
