import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.route("**/*.js", (route) => route.abort());
await page.goto("http://127.0.0.1:4321", { waitUntil: "networkidle" });
for (const name of [
  "social",
  "logo-light",
  "logo-dark",
  "wordmark-light",
  "wordmark-dark",
]) {
  const dark = name.endsWith("dark"),
    social = name === "social",
    logo = name.startsWith("logo");
  await page.evaluate(
    ({ dark, social, logo }) => {
      document.body.innerHTML =
        '<div id="asset" style="display:inline-flex;gap:30px;align-items:center;justify-content:center;padding:20px;background:' +
        (social ? "#fbf7ed" : "transparent") +
        ";color:" +
        (dark ? "white" : "#153c20") +
        ";" +
        (social ? "width:1200px;height:630px;" : "") +
        '">' +
        (social || logo
          ? '<img style="order:' +
            (social ? 1 : 0) +
            '" width="' +
            (social ? 520 : 230) +
            '" src="/brand/owl.webp">'
          : "") +
        '<span class="brand" style="font-size:100px;letter-spacing:-5px">marketwise<b>.</b>' +
        (social || logo
          ? '<small style="font-size:32px">It pays to be wise.</small>'
          : "") +
        "</span></div>";
      document.body.style.background = "transparent";
    },
    { dark, social, logo },
  );
  await page.evaluate(() => document.fonts.ready);
  await page
    .locator("#asset")
    .screenshot({
      path: "public/brand/" + name + ".png",
      omitBackground: true,
    });
}
await browser.close();
