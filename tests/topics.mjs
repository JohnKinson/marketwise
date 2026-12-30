import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 844 } });
  const url = process.env.TEST_URL || "http://127.0.0.1:4321/";
  await page.goto(url, { waitUntil: "networkidle" });
  const paths = await page
    .locator(".tiles a,.links a,.learn")
    .evaluateAll((links) => links.map((l) => l.href));
  assert.equal(new Set(paths).size, 15);
  const expected = [
    "£1,220.00",
    "£480.00",
    "£32.00",
    "£379.50",
    "£721.00",
    "£1,331.44",
  ];
  for (const [i, path] of paths.entries()) {
    assert.equal((await page.goto(path)).status(), 200);
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path,
    );
    if (i > 0 && i < 7) {
      await page.waitForLoadState("networkidle");
      await page.selectOption("select", "0");
      await page
        .locator(".cost b")
        .first()
        .getByText(expected[i - 1], { exact: true })
        .waitFor({ timeout: 3000 });
      await page.selectOption("select", "2");
      await page.locator(".explore summary").click();
      if (i === 4)
        await page.screenshot({ path: "/tmp/energy.png", fullPage: true });
    }
    console.log(path);
  }
} finally {
  await browser.close();
}
