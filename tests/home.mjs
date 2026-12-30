import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const width of [375, 1440, 320, 740, 820]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    page.setDefaultTimeout(12000);
    await page.goto(process.env.TEST_URL || "http://localhost:4321/", {
      waitUntil: "networkidle",
    });
    await page.evaluate(() => document.fonts.ready);
    if (width <= 760)
      assert(
        await page.evaluate(
          () =>
            document.querySelector(".art").getBoundingClientRect().bottom <=
            document.querySelector(".copy p").getBoundingClientRect().top,
        ),
        "Owl overlaps intro",
      );
    await page.screenshot({
      path: "/tmp/start" + width + ".png",
      fullPage: true,
    });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    await click("See sample results");
    await page.waitForSelector("article");
    assert.equal(await page.locator("article").count(), 4);
    await click("Edit answers");
    await click("Edit home");
    assert.equal(await page.inputValue("#location"), "York");
    await click("Home");
    await click("Compare home insurance");
    assert.equal(await page.inputValue("#location"), "");
    console.log(width, "passed");
    await page.close();
  }
} finally {
  await browser.close();
}
