const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {}),
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  const errors = [];
  const network = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("request", (req) => network.push(req.url()));
  await page.goto("http://127.0.0.1:8788/");
  await page.locator("#screen-title").waitFor();
  await page.screenshot({
    path: "/tmp/oliver-consultant-entry.png",
    fullPage: true,
  });
  await page.locator("input[type=url]").fill("http://bad.example");
  await page
    .getByRole("button", { name: "Získať návrh webu ↗", exact: true })
    .click();
  assert.match(
    await page.locator("#status").textContent(),
    /platnú verejnú HTTPS/,
  );
  await page.locator("input[type=url]").fill("https://example.com");
  await page
    .getByRole("button", { name: "Získať návrh webu ↗", exact: true })
    .click();
  await page.getByText("Firemný web", { exact: true }).click();
  await page.getByRole("button", { name: "Pokračovať →" }).click();
  await page.getByText("Viac dopytov", { exact: true }).click();
  await page
    .locator("textarea")
    .fill("Prémiové interiérové štúdio pre rodinné domy");
  await page.screenshot({
    path: "/tmp/oliver-consultant-questions.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Pokračovať →" }).click();
  await page.getByText("Portfólio / referencie", { exact: true }).click();
  await page.getByText("Slovenčina + angličtina", { exact: true }).click();
  await page.getByRole("button", { name: "Pokračovať →" }).click();
  await page.getByText("2 000–4 000 €", { exact: true }).click();
  await page.getByRole("button", { name: "Zobraziť môj návrh ↗" }).click();
  await page.locator("#mode-note").waitFor();
  assert.match(await page.locator("#mode-note").textContent(), /DEMO/);
  assert.match(await page.locator("#price").textContent(), /2490/);
  await page.screenshot({
    path: "/tmp/oliver-consultant-result.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Poslať Oliverovi zadanie ↗" })
    .click();
  await page.locator("input[autocomplete=name]").fill("Demo Person");
  await page.locator("input[type=email]").fill("demo@example.com");
  await page.locator(".agree input").check();
  await page.getByRole("button", { name: "Simulovať odoslanie ↗" }).click();
  assert.match(
    await page.locator("#screen").textContent(),
    /Nič nebolo odoslané/,
  );
  assert.ok(network.every((u) => u.startsWith("http://127.0.0.1:8788/")));
  assert.deepEqual(errors, []);
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await mobile.goto("http://127.0.0.1:8788/");
  await mobile.screenshot({
    path: "/tmp/oliver-consultant-mobile.png",
    fullPage: true,
  });
  assert.equal(
    await mobile.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
    true,
  );
  await mobile.getByRole("button", { name: "EN", exact: true }).click();
  await mobile
    .getByRole("button", { name: "I don’t have a website yet" })
    .click();
  await mobile.getByText("Landing page", { exact: true }).click();
  await mobile.getByRole("button", { name: "Continue →" }).click();
  await mobile.getByText("Bookings", { exact: true }).click();
  await mobile.locator("textarea").fill("A premium local studio.");
  await mobile.getByRole("button", { name: "Continue →" }).click();
  await mobile.getByText("Inquiry / booking", { exact: true }).click();
  await mobile.getByRole("button", { name: "Continue →" }).click();
  await mobile.getByRole("button", { name: "Show my concept ↗" }).click();
  assert.match(await mobile.locator("#mode-note").textContent(), /DEMO/);
  assert.equal(
    await mobile.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
    true,
  );
  await mobile.screenshot({
    path: "/tmp/oliver-consultant-mobile-result.png",
    fullPage: true,
  });
  await browser.close();
  console.log(
    "PASS: desktop SK end-to-end URL/validation/lead; mobile EN no-site; no unexpected network calls, errors, or horizontal overflow.",
  );
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
