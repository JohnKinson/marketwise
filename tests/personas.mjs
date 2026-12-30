import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const url = process.env.TEST_URL || "http://127.0.0.1:4321/";
const trials = [
  ["US apartment renter", 375, "US"],
  ["UK keyboard user", 1280, "UK"],
  ["UK price shopper", 320, "UK"],
  ["US returning customer", 820, "US"],
  ["UK guided first-time buyer", 390, "UK"],
  [
    "Car driver with major repair",
    360,
    "UK",
    "car-insurance",
    "£1,030.00",
    "£820.00",
  ],
  ["High electricity usage", 1024, "UK", "energy", "£1,459.50", "£1,369.00"],
  ["Broadband renewal", 375, "UK", "broadband", "£721.00", "£768.00"],
  ["Year-round sports fan", 320, "UK", "tv", "£336.00", "£288.00"],
  ["Heavy mobile data user", 768, "UK", "phones", "£348.00", "£216.00"],
];
for (const [i, [name, width, market, path, x, y]] of trials.entries()) {
  const p = await browser.newPage({ viewport: { width, height: 800 } });
  p.setDefaultTimeout(7000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const fits = async () =>
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "horizontal overflow",
    );
  try {
    await p.addInitScript(
      (m) => localStorage.setItem("marketwise:country", m),
      market,
    );
    await p.goto(url, { waitUntil: "networkidle" });
    await p.waitForFunction(
      (m) => document.querySelector("select")?.value === m,
      market,
    );
    await fits();
    if (path) {
      await p.locator('.tiles a[href$="/' + path + '/"]').click();
      if (path !== "car-insurance") await click("Try example");
      await p.waitForSelector(".cost");
      await p.waitForLoadState("networkidle");
      await p.locator("select").selectOption("2");
      await p.locator(".explore summary").click();
      assert.deepEqual(await p.locator(".cost b").allInnerTexts(), [x, y]);
    } else {
      await click("Compare home insurance");
      if (i === 4) {
        await click("Guide me");
        await p.locator("#location").fill("Swansea");
        await click("Continue");
        await click("Detached");
        await click("3");
        await click("Mortgaged");
        await click("Main residence");
        await click("Buildings only");
        await click("2000 onwards");
        await click("Brick");
        await click("Slate");
        await click("£300,000");
        await click("No");
        await click("None");
        await click("£350");
      } else if (i === 0) {
        await p.locator("#location").fill("Charlotte, NC");
        for (const a of ["Apartment", "2", "Rented", "Main residence"])
          await p.getByRole("radio", { name: a, exact: true }).check();
        await click("Continue");
        await p.getByLabel("$40,000", { exact: true }).check();
        await click("Continue");
        for (const a of ["No", "None", "$200"])
          await p.getByRole("radio", { name: a, exact: true }).check();
        await click("Continue");
        assert.match(
          await p.locator("main").innerText(),
          /Personal property only/,
        );
      } else if (i === 1) {
        await p.locator("#location").fill("SW1A");
        await p.locator("#location").press("Enter");
        assert.equal(
          await p.locator("#location").getAttribute("aria-invalid"),
          "true",
        );
        assert.match(await p.locator(".example").first().innerText(), /0 of 5/);
        await p.locator("#location").fill("SW1A 1AA");
        for (const group of await p.locator("fieldset").all()) {
          await group.getByRole("radio").first().press("Space");
        }
        await click("Continue");
        await p.getByText("Choose your cover", { exact: true }).waitFor();
      } else await click("Try a pre-filled example home");
      if (i !== 1) {
        await click("See sample results");
        await p.waitForSelector("article");
        if (i === 2) {
          await p.getByLabel("Compare Fernwick").check();
          await p.getByLabel("Includes accidental damage").check();
          assert(
            !(await p.locator(".short").count()) ||
              (await p
                .locator(".short")
                .innerText()
                .then((s) => s.includes("filter"))),
            "shortlist silently retains excluded plan",
          );
          await click("Reset filters");
          assert.equal(await p.locator("article").count(), 4);
          assert(await p.getByLabel("Compare Fernwick").isChecked());
        } else if (i === 3) {
          await click("Save comparison");
          await p.getByText("Saved in this browser", { exact: true }).waitFor();
          await click("Saved");
          assert.match(
            await p.locator("dialog[open]").innerText(),
            /Dwelling and personal property/,
          );
        } else assert.equal(await p.locator("article").count(), 4);
      }
    }
    await fits();
    assert.deepEqual(errors, []);
    console.log("PASS", name);
  } catch (e) {
    console.log("FAIL", name, e.message.slice(0, 350));
    process.exitCode = 1;
  } finally {
    await p.close();
  }
}
await browser.close();
