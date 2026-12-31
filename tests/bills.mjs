import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ viewport: { width: 375, height: 830 } });
  p.setDefaultTimeout(15000);
  await p.addInitScript(() => localStorage.setItem("marketwise:country", "UK"));
  const url = process.env.TEST_URL || "http://127.0.0.1:4321/";
  for (const name of ["energy", "broadband", "tv", "phones"]) {
    await p.goto(url + name + "/", { waitUntil: "networkidle" });
    if (name === "energy") {
      const panel = p.locator(".energySummary");
      assert.equal(await panel.locator("b").count(), 3);
      assert.match(await panel.innerText(), /Good Energy/);
      assert.match(await panel.innerText(), /899.90/);
      for (const [name, count] of [
        ["Fixed", 2],
        ["Variable", 1],
        ["No exit fee", 1],
        ["All tariffs", 3],
      ]) {
        await p.getByRole("button", { name, exact: true }).click();
        assert.equal(await panel.locator("b").count(), count);
        assert.equal(await p.locator(".billTotal").count(), count);
      }
      await p.getByText("How this total is calculated").first().click();
      await p
        .getByText(/Energy used ·/)
        .first()
        .waitFor();
      await p.getByText("1–2 people").click();
      assert.match(await panel.innerText(), /1,500/);
      await p.getByText("5+ people").click();
      assert.match(await panel.innerText(), /3,500/);
      await p.getByText("I know my kWh").click();
      await p.getByLabel(/Electricity per year/).fill("2700");
      assert.match(await panel.innerText(), /869.14/);
      await p.getByLabel(/Add another supplier/).check();
      await p.getByLabel(/Electricity unit rate/).fill("20");
      await p.getByLabel(/Electricity standing/).fill("30");
      assert.match(await panel.locator("b").first().innerText(), /649.50/);
      await p.getByLabel(/Add another supplier/).uncheck();
      await p.locator("select").selectOption("A");
      assert.match(await panel.innerText(), /Eastern/);
      assert(!(await panel.innerText()).includes("869.14"));
      await p.locator("select").selectOption("C");

      const first = p.locator(".billTotal").first();
      assert.match(await first.innerText(), /869.14/);
      await p.getByLabel("Include gas").check();
      await p.getByLabel(/Gas per year/).fill("11500");
      assert.match(await first.innerText(), /1,912.69/);
      await p.getByLabel(/Current annual/).fill("2000");
      assert.match(await first.innerText(), /87.31 less/);
      if (process.env.LIVE) {
        await p.getByText("Refresh Octopus rates").click();
        await p.waitForFunction(
          () => !document.querySelector(".bills .cta").disabled,
        );
        assert.match(
          await p.getByRole("status").innerText(),
          /Rates retrieved/,
        );
      }
      await p.route("https://api.octopus.energy/**", (r) => r.abort());
      await p.getByText("Refresh Octopus rates").click();
      await p.getByText(/Refresh unavailable/).waitFor();
      assert.equal(await p.locator(".billTotal").count(), 3);
    } else {
      await p.getByLabel(/Current monthly/).fill("40");
      await p.getByLabel(/New monthly/).fill("20");
      await p.locator("select").selectOption("6");
      await p.getByLabel(/afterwards/).fill("30");
      await p.getByLabel(/switching fees/).fill("25");
      assert.match(
        await p.getByRole("status").innerText(),
        /£325.00.*£155.00 less/,
      );
      await p.getByLabel(/New monthly/).fill("-4");
      await p.locator(".bills").getByRole("alert").waitFor();
      assert.equal(await p.getByRole("status").innerText(), "");
      await p.getByLabel(/New monthly/).fill("20");
    }
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.screenshot({ path: "/tmp/bill-" + name + ".png", fullPage: true });
    await p.getByText("Try example", { exact: true }).click();
    await p.waitForSelector(".cost");
    console.log(name, "passed");
  }
} finally {
  await b.close();
}
