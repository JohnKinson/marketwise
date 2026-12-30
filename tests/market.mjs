import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 844 } });
  page.setDefaultTimeout(6500);
  const url = process.env.TEST_URL || "http://127.0.0.1:4321/";
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.route("**/cdn-cgi/trace", (r) => r.fulfill({ body: "loc=US\n" }));
  await page.route("https://api.country.is/", (r) =>
    r.fulfill({ json: { country: "US" } }),
  );
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForFunction(
    () => document.querySelector("select")?.value === "US",
  );
  assert.equal(await page.getByLabel("Country").inputValue(), "US");
  await click("Compare home insurance");
  await click("Try a pre-filled example home");
  await click("Edit home");
  await page.locator("#location").fill("123");
  await click("Continue");
  await page.waitForSelector("[role=alert]");
  await page.locator("#location").fill("02108-1234");
  for (let i = 0; i < 3; i++) await click("Continue");
  await page.getByText("02108-1234").waitFor();
  await click("See sample results");
  await page.waitForSelector("article");
  const results = await page.locator("main").innerText();
  assert.match(results, /deductible/i);
  assert(!results.includes("£") && results.includes("$"));
  await click("Save comparison");
  await page.getByText("Saved in this browser", { exact: true }).waitFor();
  await click("Finish and clear answers");
  await page.getByLabel("Country").selectOption("UK");
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await page.getByLabel("Country").inputValue(), "UK");
  await click("Compare home insurance");
  await click("Guide me");
  for (const area of ["LL57 2DG", "St Davids", "Ballymena", "Fort William"]) {
    await page.locator("#location").fill(area);
    await click("Continue");
    await page.getByText("What kind of home is it?").waitFor();
    await click("Back");
  }
  await click("Home");
  await click("Saved");
  await click("Review answers");
  await click("See sample results");
  await page.waitForSelector("article");
  assert.match(await page.locator("main").innerText(), /USD/);
  await page.goto(url, { waitUntil: "networkidle" });
  await page.getByLabel("Country").selectOption("US");
  for (const link of await page
    .locator(".tiles a")
    .evaluateAll((a) => a.map((l) => l.href))) {
    await page.goto(link, { waitUntil: "networkidle" });
    if (link.endsWith("/energy/")) {
      await page.locator(".energySummary").waitFor();
      await click("US example");
    }
    assert.match(await page.locator(".cost b").first().innerText(), /\$/);
    assert(!(await page.locator("main").innerText()).includes("£"));
  }
  console.log("Regional checks passed");
} finally {
  await browser.close();
}
