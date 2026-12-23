import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const dir = resolve(dirname(fileURLToPath(import.meta.url)), "public");
const read = (p) => readFile(resolve(dir, p), "utf8");
let html = await read("index.html");
let css = await read("consultant.css");
for (const font of [
  "anton-regular.woff2",
  "inter-regular.woff2",
  "inter-medium.woff2",
]) {
  const b = (await readFile(resolve(dir, "fonts", font))).toString("base64");
  css = css.replace(`./fonts/${font}`, `data:font/woff2;base64,${b}`);
}
const js = await read("consultant.js");
html = html
  .replace(
    '<link rel="stylesheet" href="./consultant.css">',
    () => `<style>${css}</style>`,
  )
  .replace(
    '<script type="module" src="./consultant.js"></script>',
    () =>
      `<script type="module">${js.replace(/<\/script/gi, "<\\/script")}</script>`,
  );
const output = process.argv[2];
if (!output) throw Error("Choose a local output file");
await writeFile(output, html);
console.log(output);
