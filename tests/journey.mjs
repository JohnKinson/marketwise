import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const width of [1440, 820, 375]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(15000);
    const btn = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    const check = async (name) => {
      await page.evaluate(() => document.fonts.ready);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.screenshot({
        path: "/tmp/" + name + width + ".png",
        fullPage: true,
      });
    };
    await page.goto(process.env.TEST_URL || "http://127.0.0.1:4321", {
      waitUntil: "networkidle",
    });
    await check("home");
    await btn("Compare home insurance");
    await btn("Continue");
    await page.waitForSelector("[role=alert]");
    assert.equal(await page.locator("input[name=location]").count(), 0);
    await page.locator("#location").fill("CF10 1EP");
    const fill = async () => {
      for (const s of await page.locator("fieldset.field").all())
        await s.getByRole("radio").first().check();
    };
    await fill();
    if (width === 375) await page.getByLabel("Rented", { exact: true }).check();
    await btn("Continue");
    if (width === 375)
      assert.equal(await page.locator("fieldset.field").count(), 1);
    else await page.locator("#cover").check();
    await fill();
    await check("cover");
    await btn("Continue");
    await fill();
    await fill();
    await btn("Continue");
    await btn("Edit history");
    await page.getByLabel("£500", { exact: true }).check();
    await btn("Continue");
    await btn("See sample results");
    await page.waitForSelector("article");
    assert.equal(await page.locator("article").count(), 4);
    await page.selectOption("select", "excess");
    assert.match(
      await page.locator("article").first().innerText(),
      /Brindle Oak/,
    );
    await page.getByLabel("Includes accidental damage").check();
    await page.getByLabel("Meets cover and excess targets").check();
    assert.equal(await page.locator("article").count(), 2);
    await page.locator("summary").first().click();
    await page.getByLabel("Compare Brindle Oak").check();
    await page.getByLabel("Compare Moss & Mere").check();
    await page.waitForSelector("table");
    await btn("Save comparison");
    await page.getByText("Saved in this browser", { exact: true }).waitFor();
    await check("results");
    await btn("Back");
    await btn("See sample results");
    await btn("Finish and clear answers");
    await page.reload({ waitUntil: "networkidle" });
    await btn("Saved");
    await btn("Review answers");
    await btn("See sample results");
    await btn("Saved");
    await btn("Delete");
    await btn("Close");
    await btn("Finish and clear answers");
    await btn("Compare home insurance");
    assert.equal(await page.locator("input:checked").count(), 0);
    await btn("Try a pre-filled example home");
    await btn("See sample results");
    await page.waitForSelector("article");
    console.log(width, "passed");
    await page.close();
  }
} finally {
  await browser.close();
}
