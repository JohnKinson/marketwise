// Export responsive copies from the transparent reference-based lockup.
import sharp from "sharp";
const path = "public/brand/";
const source = path + "logo-light.png";
const { width, height } = await sharp(source).metadata();
await sharp(source)
  .resize(800)
  .webp({ quality: 94 })
  .toFile(path + "logo.webp");
await sharp(source)
  .resize(1120)
  .extend({ top: 91, bottom: 91, left: 40, right: 40, background: "#fffaf1" })
  .flatten({ background: "#fffaf1" })
  .png()
  .toFile(path + "social.png");
const left = Math.floor(width * 0.31);
await sharp(source)
  .extract({
    left,
    top: 0,
    width: width - left,
    height: Math.floor(height * 0.72),
  })
  .png()
  .toFile(path + "wordmark-light.png");
for (const item of ["logo", "wordmark"]) {
  const light = path + item + "-light.png";
  const image = sharp(light);
  const { width, height } = await image.metadata();
  const mask = await image
    .extractChannel("alpha")
    .toColourspace("b-w")
    .png()
    .toBuffer();
  const inverse = await sharp({
    create: { width, height, channels: 3, background: "#fffaf1" },
  })
    .joinChannel(mask)
    .png()
    .toBuffer();
  if (item === "wordmark")
    await sharp(inverse).toFile(path + item + "-dark.png");
  else {
    const lettering = await sharp(inverse)
      .extract({ left, top: 0, width: width - left, height })
      .png()
      .toBuffer();
    await sharp(light)
      .composite([{ input: lettering, top: 0, left }])
      .toFile(path + "logo-dark.png");
  }
}
await sharp(path + "owl.png")
  .resize({ height: 1100 })
  .webp({ quality: 91 })
  .toFile(path + "owl.webp");
for (const size of [16, 32, 48, 180, 192, 512]) {
  const name =
    size === 180 ? "apple" : size < 100 ? "owl-" + size : String(size);
  const icon = sharp("design/owl-face.png")
    .trim()
    .resize(size, size, { fit: "contain", background: "#00000000" });
  if (size >= 180) icon.flatten({ background: "#fdf9f1" });
  await icon.png().toFile(path + name + ".png");
}
