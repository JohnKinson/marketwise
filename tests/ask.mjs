import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  for (const width of [375, 1440]) {
    const p = await browser.newPage({ viewport: { width, height: 790 } });
    await p.goto(process.env.TEST_URL || "http://127.0.0.1:4321/", {
      waitUntil: "networkidle",
    });
    const requests = [];
    p.on("request", (r) => requests.push(r.url()));
    await p.getByRole("button", { name: "Ask Marketwise" }).click();
    for (const [q, answer] of [
      ["What is voluntary excess?", "£650"],
      ["What does a premium mean?", "instalments"],
      ["How do I compare quotes?", "shortlist"],
      ["Which policy should I choose?", "authorised adviser"],
      ["dinosaurs", "couldn’t match"],
      ["How much contents cover?", "room"],
      ["Does renting matter?", "landlord"],
    ]) {
      await p.locator("[name=question]").fill(q);
      await p.locator("[name=question]").press("Enter");
      await p.locator(".answer").waitFor();
      assert.ok((await p.locator(".answer").innerText()).includes(answer), q);
    }
    assert.equal(requests.length, 0);
    await p.screenshot({ path: "/tmp/ask" + width + ".png" });
    await p.keyboard.press("Escape");
    assert.equal(await p.locator("dialog[open]").count(), 0);
    await p.close();
    console.log(width, "passed");
  }
} finally {
  await browser.close();
}
