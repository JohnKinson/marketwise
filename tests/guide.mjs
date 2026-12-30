import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const owner of [true, false]) {
    const p = await browser.newPage({
      viewport: { width: owner ? 1250 : 375, height: 850 },
    });
    p.setDefaultTimeout(15000);
    await p.goto(process.env.TEST_URL || "http://127.0.0.1:4321/", {
      waitUntil: "networkidle",
    });
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    await click("Compare home insurance");
    await click("Guide me");
    await p.locator("#location").fill("Cardiff");
    await click("Continue");
    await click("Back");
    assert.equal(await p.inputValue("#location"), "Cardiff");
    await p.locator("#location").fill("York");
    await click("Continue");
    await click("Flat");
    await click("2");
    await click(owner ? "Mortgaged" : "Rented");
    await click("Main residence");
    if (owner)
      for (const answer of [
        "Buildings and contents",
        "Before 1900",
        "Brick",
        "Tile",
        "£800,000",
      ])
        await click(answer);
    await click("£120,000");
    await click("Yes");
    await click("Later");
    await click("One");
    await click("Theft");
    await click("£100");
    await click("See sample results");
    const text = await p.locator(".warn").first().innerText();
    assert.ok(text.includes("£85,000 below"));
    assert.equal(text.includes("£450,000 below"), owner);
    await p.getByLabel("Compare Fernwick").check();
    await p.getByLabel("Compare Brindle Oak").check();
    await p.getByLabel("Example repair bill").selectOption("0");
    assert.match(
      await p.locator(".short .fit").innerText(),
      /Fernwick costs £136 less/,
    );
    await p.getByLabel("Example repair bill").selectOption("900");
    assert.match(
      await p.locator(".short .fit").innerText(),
      /Brindle Oak costs £114 less/,
    );
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p
      .locator(".short")
      .screenshot({ path: "/tmp/new-short-" + owner + ".png" });
    await p.getByText("Add a renewal review to your calendar").click();
    await p.locator("input[type=date]").fill("2030-02-01");
    const download = p.waitForEvent("download");
    await click("Download calendar event");
    assert.match(
      await readFile(await (await download).path(), "utf8"),
      /DTSTART;VALUE=DATE:20300201/,
    );
    console.log(owner ? "Owner passed" : "Renter passed");
    await p.close();
  }
} finally {
  await browser.close();
}
